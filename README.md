# AccessMap

Making public spaces accessible to everyone.

## Run locally

Use Node.js 24 and npm. In the unzipped project folder run

```sh
npm ci
npm start
```

Open http://localhost:3000. The first local run downloads MongoDB 8.0.5 if needed. A compatible OS and an internet connection are required. If automatic download is unavailable, install MongoDB Community separately and set MONGODB_URI to mongodb://127.0.0.1:27017/accessmap before starting. The managed local process uses a real WiredTiger database in database/ and binds to loopback. Keep that directory across restarts. Use one app instance per local data directory. npm start rebuilds the React client each time.

Run `npm test` to test the API and score calculation with a separate temporary database. The test ignores Atlas and Cloudinary credentials. It checks registration, sign-in, invalid reports, access control, bookmarks, reviews, distance queries, verification and deletion.

## Connect Atlas and configure an administrator

1. Create an Atlas cluster, a database user with readWrite on accessmap, and a network access rule for your server IP. Copy the Drivers connection string and specify accessmap before the query string. URL-encode credentials.
2. Create a private .env file in the project root. Use real values in place of the examples. Omit MONGODB_URI for local storage. Generate JWT_SECRET with `openssl rand -hex 32`. Without a fixed secret, restarting signs everyone out.
3. By default, startup adds missing sample listings, including international places, without replacing user reports. Set SEED=false to disable sample seeding. Existing data stays in its original database when you switch connections.
4. Run the following commands after npm ci to load .env explicitly.

```sh
npx vite build
node --env-file=.env server.mjs
```

Example .env

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@HOST/accessmap?retryWrites=true&w=majority
JWT_SECRET=replace-with-random-secret
ADMIN_EMAIL=moderator@example.org
ADMIN_PASSWORD=replace-with-a-unique-long-password
SEED=false
PORT=3000
```

Use a new admin email and a password of 12–72 bytes. Bootstrap only inserts a new account. It never elevates an existing member. Remove ADMIN_EMAIL and ADMIN_PASSWORD after provisioning. Sign in via Profile and choose Admin dashboard to verify or delete reports. Clear the nearby filter to see all reports. Submitted reports appear immediately with a pending label in details.

Optionally set CLOUDINARY_URL to your Cloudinary environment URL before launch. Without it, uploaded photos are stored as data URLs in MongoDB. One JPG, PNG or WebP up to 2.7 MB is accepted per report.

## Implement and demonstrate

1. Open Explore. Select a pin or card to inspect the full facility list. Search matches reported names, categories and addresses. Combine category chips, legend and filters. Use the location menu to jump between New York, New Delhi, Bengaluru, London, Tokyo, Dubai and Sydney, or choose Near me for a 2 km query after permission. Geolocation requires localhost or HTTPS.
2. Open About to try the calculator. In shared.mjs each selected facility contributes its weight once. Ramp and entrance contribute 25 each, washroom 20, step-free floors 15, parking 10 and signage 5. The first three yield 70%. Prototype cutoffs are 80 for Accessible and 40 for Partial. Unknown features earn zero. These bands are illustrative and cannot certify safe access.
3. Register from Profile. Choose Report a place, supply the street address, position the map center manually at the entrance, select facilities and submit. Addresses are not geocoded. Check the report details, add a review, bookmark it and reload Saved.
4. main.jsx renders React components, opens native dialogs and uses Axios. style.css and Tailwind handle desktop and mobile layouts. map.js uses Leaflet with bundled Manhattan vector data and illustrative labels at zoom 14. Other areas and zoom levels use online Esri tiles via a fixed Express endpoint.
5. server.mjs hashes passwords with bcrypt, signs seven-day JWTs and checks the user role in MongoDB. Mongoose stores users, places, bookmarks and reviews. A unique user/place index prevents duplicate bookmarks. A 2dsphere index supports $near on GeoJSON points in longitude, latitude order. The API derives scores from stored facilities on read.
6. To inspect nearby results in Postman, send GET /api/places?lat=40.752&lng=-73.984&km=2. POST /api/register or /api/login returns a token. Use Authorization Bearer authentication for POST /api/places and /api/place/{id}/{save|review|verify|delete}. See test.mjs for request bodies.

## Deployment considerations

Deploy the Node process behind HTTPS with Atlas, a stable secret and restricted credentials. Before opening registration to the public, add rate limits, hardened session storage, image decoding and metadata removal, reporting safeguards, backups and pagination. The prototype uses browser local storage for JWTs and loads all matching places, images and reviews together. Confirm tile licensing and attribution before public deployment. Conduct keyboard, screen-reader and field testing with community members.

All seeded place details and accessibility scores, including the international listings, are illustrative and unverified. Do not use them for travel decisions. Map data © OpenStreetMap contributors (https://www.openstreetmap.org/copyright), via OpenFreeMap and OpenMapTiles. Online basemap by Esri and contributors. Illustrative photos from Unsplash. Icons by Lucide. Font by Manrope contributors.

Development used Code0 for planning and implementation, along with automated Node checks. No Postman sessions are claimed.
