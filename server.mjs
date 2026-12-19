import axios from "axios";
import express from "express";
import m from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { v2 as cloud } from "cloudinary";
import { score, categories } from "./shared.mjs";
import seed from "./seed.mjs";
const env = process.env,
  key = env.JWT_SECRET || randomBytes(48),
  app = express();
let uri = env.MONGODB_URI;
if (!uri) {
  const dbPath = path.resolve(env.DATA_DIR || "database");
  fs.mkdirSync(dbPath, { recursive: true });
  const mongo = await MongoMemoryServer.create({
    binary: {
      version: "8.0.5",
      systemBinary: fs.existsSync("work/mongod")
        ? path.resolve("work/mongod")
        : undefined,
    },
    instance: { dbPath, storageEngine: "wiredTiger" },
  });
  uri = mongo.getUri("accessmap");
}
await m.connect(uri);
const id = m.Schema.Types.ObjectId,
  User = m.model("User", {
    name: String,
    email: { type: String, unique: true },
    hash: String,
    role: String,
  }),
  Place = m.model(
    "Place",
    new m.Schema(
      {
        name: String,
        address: String,
        category: String,
        location: { type: { type: String }, coordinates: [Number] },
        facilities: [Number],
        photo: String,
        sample: Boolean,
        verified: Boolean,
        author: id,
      },
      { timestamps: true },
    ).index({ location: "2dsphere" }),
  ),
  Review = m.model("Review", {
    place: id,
    user: id,
    name: String,
    rating: Number,
    comment: String,
    date: Date,
  }),
  Bookmark = m.model(
    "Bookmark",
    new m.Schema({ user: id, place: id }).index(
      { user: 1, place: 1 },
      { unique: true },
    ),
  );
await Place.init();
if (env.SEED !== "false")
  await Place.bulkWrite(
    seed.map((place) => ({
      updateOne: {
        filter: { sample: true, name: place.name, address: place.address },
        update: { $setOnInsert: place },
        upsert: true,
      },
    })),
  );
if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.length >= 12)
  await User.updateOne(
    { email: env.ADMIN_EMAIL.toLowerCase() },
    {
      $setOnInsert: {
        name: "Moderator",
        hash: await bcrypt.hash(env.ADMIN_PASSWORD, 12),
        role: "admin",
      },
    },
    { upsert: true },
  );
const check = (v, msg = "Check your input", status = 400) => {
  if (!v) throw Object.assign(new Error(msg), { status });
};
function str(s, n = 120) {
  check(typeof s === "string" && s.trim() && s.length <= n);
  return s.trim();
}
app.use(express.json({ limit: "4mb" }));
app.post("/api/:mode", async (req, res, next) => {
  const { mode } = req.params;
  if (!["login", "register"].includes(mode)) return next();
  let { name, email, password } = req.body;
  email = str(email, 254).toLowerCase();
  check(
    /^\S+@\S+\.\S+$/.test(email) &&
      typeof password === "string" &&
      password.length >= 8 &&
      Buffer.byteLength(password) <= 72,
    "Use a valid email and a password of 8–72 bytes",
  );
  let u = await User.findOne({ email });
  if (mode === "register") {
    check(!u, "Email already registered");
    u = await User.create({
      name: str(name, 60),
      email,
      hash: await bcrypt.hash(password, 12),
      role: "member",
    });
  } else
    check(
      u && (await bcrypt.compare(password, u.hash)),
      "Incorrect email or password",
      401,
    );
  res.json({ token: jwt.sign({ sub: u.id }, key, { expiresIn: "7d" }) });
});
app.use("/api", async (req, res, next) => {
  if (req.headers.authorization) {
    try {
      req.user = await User.findById(
        jwt.verify(req.headers.authorization.slice(7), key).sub,
      ).select("name role email");
    } catch {}
    check(req.user, "Sign in again", 401);
  }
  if (req.method !== "GET") check(req.user, "Please sign in", 401);
  next();
});
app.get("/api/places", async ({ user, query: q }, res) => {
  let filter = {};
  if (q.lat !== undefined) {
    check(
      Math.abs(+q.lat) <= 90 &&
        Math.abs(+q.lng) <= 180 &&
        +q.km > 0 &&
        +q.km <= 100,
    );
    filter.location = {
      $near: {
        $geometry: { type: "Point", coordinates: [+q.lng, +q.lat] },
        $maxDistance: q.km * 1000,
      },
    };
  }
  const places = await Place.find(filter).lean();
  res.json({
    user,
    saved: user ? await Bookmark.find({ user: user.id }).distinct("place") : [],
    places: places.map((p) => ({ ...p, score: score(p.facilities) })),
    reviews: await Review.find({
      place: { $in: places.map((p) => p._id) },
    }).sort({ date: -1 }),
  });
});
app.post("/api/places", async ({ body: b, user }, res) => {
  const { lat, lng, category, facilities: f } = b;
  check(
    Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lng) <= 180 &&
      categories.indexOf(category) > 0 &&
      Array.isArray(f) &&
      f.length <= 6 &&
      f.every((i) => Number.isInteger(i) && i >= 0 && i < 6),
  );
  let photo = b.photo;
  if (photo) {
    check(
      typeof photo === "string" &&
        /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(photo),
      "Choose a JPG, WebP or PNG",
    );
    if (env.CLOUDINARY_URL)
      photo = (await cloud.uploader.upload(photo)).secure_url;
  }
  res.json(
    await Place.create({
      author: user.id,
      name: str(b.name),
      address: str(b.address, 240),
      category,
      location: { type: "Point", coordinates: [lng, lat] },
      photo,
      facilities: [...new Set(f)],
    }),
  );
});
app.post(
  "/api/place/:id/:action",
  async ({ params: { id: place, action }, user, body: b }, res) => {
    check(
      m.isObjectIdOrHexString(place) && (await Place.exists({ _id: place })),
      "Place unavailable",
      404,
    );
    const pair = { place, user: user.id };
    if (action === "save") {
      if (b.saved) await Bookmark.updateOne(pair, pair, { upsert: true });
      else await Bookmark.deleteOne(pair);
    } else if (action === "review") {
      check([1, 2, 3, 4, 5].includes(b.rating));
      await Review.create({
        ...pair,
        rating: b.rating,
        name: user.name,
        date: new Date(),
        comment: str(b.comment, 800),
      });
    } else {
      check(user.role === "admin", "Admin only", 403);
      if (action === "verify")
        await Place.updateOne({ _id: place }, { verified: true });
      else {
        check(action === "delete");
        await Place.deleteOne({ _id: place });
        await Review.deleteMany({ place });
        await Bookmark.deleteMany({ place });
      }
    }
    res.json({ ok: true });
  },
);
app.get("/tiles/:z/:y/:x", async ({ params: { z, y, x } }, res) => {
  if (
    ![z, y, x].every((v) => /^\d{1,6}$/.test(v)) ||
    +z > 19 ||
    +y >= 2 ** z ||
    +x >= 2 ** z
  )
    return res.sendStatus(400);
  try {
    const r = await axios.get(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/" +
        [z, y, x].join("/"),
      { responseType: "arraybuffer", timeout: 9000, maxContentLength: 2000000 },
    );
    res
      .set("Cache-Control", "public, max-age=86400")
      .type("jpeg")
      .send(Buffer.from(r.data));
  } catch {
    res.sendStatus(502);
  }
});
app.use(express.static("dist"));
app.use((e, req, res, next) => {
  res
    .status(e.status || 400)
    .json({ error: e.status ? e.message : "Unable to process request" });
});
app.listen(env.PORT || 3000, () => console.log("AccessMap ready"));
