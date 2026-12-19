import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { score } from "./shared.mjs";
assert.equal(score([0, 1, 2]), 70);
assert.equal(score([0, 1, 2, 3, 4, 5]), 100);
const creds = { email: "mod@example.org", password: "test-strong-123" };
const child = spawn(process.execPath, ["server.mjs"], {
  env: {
    ...process.env,
    MONGODB_URI: "",
    CLOUDINARY_URL: "",
    DATA_DIR: mkdtempSync(join(tmpdir(), "access-test-")),
    PORT: 3321,
    ADMIN_EMAIL: creds.email,
    ADMIN_PASSWORD: creds.password,
    SEED: "false",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await new Promise((ok, no) => {
    child.stdout.on("data", (d) => {
      if (String(d).includes("ready")) ok();
    });
    child.on("exit", no);
  });
  let token = "";
  async function call(path, data, status = 200) {
    const r = await fetch("http://localhost:3321/api/" + path, {
      method: data ? "POST" : "GET",
      headers: {
        "content-type": "application/json",
        authorization: token ? "Bearer " + token : "",
      },
      body: JSON.stringify(data),
    });
    assert.equal(r.status, status, path);
    return r.json();
  }
  await call("places", {}, 401);
  token = (
    await call("register", {
      ...creds,
      email: "person@example.org",
      name: "Tester",
    })
  ).token;
  await call("places", {}, 400);
  let { _id } = await call("places", {
    name: "Site",
    category: "Parks",
    address: "Midtown",
    lat: 40.75,
    lng: -73.98,
    facilities: [0, 2],
  });
  const base = "place/" + _id + "/";
  await call(base + "verify", {}, 403);
  await call(base + "save", { saved: true });
  await call(base + "review", { rating: 5, comment: "Good" });
  let r = await call("places?lat=40.751&lng=-73.98&km=2");
  assert.equal(r.places[0].score, 45);
  assert.equal(r.saved[0], _id);
  assert.equal(r.reviews.length, 1);
  assert.equal((await call("places?lat=0&lng=0&km=2")).places.length, 0);
  token = (await call("login", creds)).token;
  await call(base + "verify", {});
  assert.ok((await call("places")).places[0].verified);
  await call(base + "delete", {});
  assert.equal((await call("places")).places.length, 0);
  console.log("API and scoring checks passed");
} finally {
  child.kill();
}
