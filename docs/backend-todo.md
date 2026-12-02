# Backend To-Do

Work through these in order. Tick each one off once it's tested.

## 1. Hardening ✅ (done 2026-11-30, 28/28 tests passed)

### Helmet
- [x] `npm i helmet`
- [x] `app.use(helmet())` as the **first** middleware in `app.js` (before `cors`)
- [x] Test: `curl -i /Welcome` → `X-Powered-By` gone, helmet headers present

### Rate limiting
- [x] `npm i express-rate-limit`
- [x] Create `middleware/ratelimit.middleware.js`
- [x] `globalLimiter`: 300 req / 15 min, keyed by IP, JSON `message`, `standardHeaders: "draft-8"`, `legacyHeaders: false`
- [x] `writeLimiter`: ~30 req / 15 min, `keyGenerator: (req) => getAuth(req).userId`
- [x] Mount `globalLimiter` **once** in `app.js`, after `clerkMiddleware`, before the routes (not in route files)
- [x] Add `writeLimiter` after `requireUserAuth` on `POST /upload-signature` (`upload.route.js`)
- [x] Add `writeLimiter` after `requireUserAuth` on `POST /memories` (`memory.route.js`)
- [x] Test: temporarily set `limit: 3`, 4th request → 429 JSON + `RateLimit` header, then set it back

### JSON 404 + error handlers
- [x] Create `middleware/error.middleware.js`
- [x] `notFoundHandler` → 404 `{ error: "Route not found" }`
- [x] `errorHandler(err, req, res, next)` (all 4 params):
  - [x] `entity.parse.failed` → 400 `{ error: "Invalid JSON body" }`
  - [x] `entity.too.large` → 413 `{ error: "Request body too large" }`
  - [x] anything else → `console.error` + 500 `{ error: "Something went wrong" }` (never send `err.message`)
- [x] Mount both **after** all routes in `app.js`: `notFoundHandler`, then `errorHandler`
- [x] Change `express.json()` to `express.json({ limit: "10kb" })`
- [x] Test: unknown route → 404 JSON; `{bad json` → 400 JSON; body over 10kb → 413 JSON

Final `app.js` order: `helmet → cors → express.json → clerkMiddleware → globalLimiter → routes → notFoundHandler → errorHandler`

## 2. Small fixes and cleanup

- [x] `updateMemoryController`: an invalid id (`CastError` on `_id`) should return `"Invalid memory id"` like the other routes, not the raw mongoose message
- [x] ~~`server.js`: exit with an error if `PORT` isn't set~~ (skipped 2026-12-02, not needed)
- [ ] `server.js`: graceful shutdown on `SIGINT`/`SIGTERM` (close the server, then `mongoose.connection.close()`)
- [ ] Replace or add to `/Welcome` with a `GET /health` route (for the host to ping)
- [ ] Remove unused dependencies (`nodemon`, `mongodb`): confirm they're unused first
- [ ] Optional: drop the redundant `userId_1` index (`index: true` on `userId`), since the `{ userId, takenAt, _id }` index covers it
- [ ] Add `backend/.env.example` with every variable name and no values (`PORT`, `URI`, `CLIENT_URL`, Clerk keys, Cloudinary keys)
- [ ] Commit the `.gitignore` `testuploads/` rule

## 3. Tests in the repo

- [ ] Move the e2e tests (CRUD, upload, imageKey, delete-image, pagination) out of the scratchpad into `backend/tests/`
- [ ] Add a `"test"` script to `package.json`
- [ ] Use a separate test database, so tests never touch real data

## 4. Missing features (from `systemdesignv2.svg`)

- [ ] **Caption generation**: an async job after `POST /memories` sends the image + date + place to a vision model, then sets `caption` and `captionStatus` to `done`/`failed`
- [ ] **Map/globe route**: `GET /memories/map` returns the user's memories that have a `location` (only the fields the globe needs), using the `2dsphere` index
- [ ] **Reverse geocoding**: turn `location` coordinates into `placeName` (Mapbox or Nominatim) when the client doesn't send one
- [ ] **Search endpoint** (later): search `note`/`caption`/`placeName` across all of a user's memories, not just the loaded page
- [ ] **Orphan image cleanup**: delete Cloudinary images in `memoria/<userId>/` that no memory points to (upload worked but saving the memory failed)

## 5. Deployment

- [x] Pick a host: Railway (backend) + Vercel (frontend), Clerk dev keys for now (no domain)
- [x] `app.set("trust proxy", 1)` so the rate limiter sees real user IPs behind the host's proxy
- [ ] Set the production env vars: `CLIENT_URL` = real frontend URL, Clerk **live** keys, Cloudinary, `URI`
- [ ] Atlas: allow the host's IP in the network access list
- [ ] Smoke test the deployed API: health, sign-in, upload, timeline, delete
