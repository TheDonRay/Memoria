# Frontend To-Do (connecting to the backend)

Work through these in order. Tick each one off once it works in the browser.

## 1. Broken now (fix first)

- [ ] **Load the memory list again**
  - `GET /api/v1/yourmemories` now returns `{ memories, nextCursor }` instead of an array
  - In `frontend/src/context/MemoriesContext.jsx`, change `data.map(fromBackend)` to use `data.memories`
  - Keep `data.nextCursor` in state (needed for step 3)
  - Done when: a signed-in user sees their saved memories in Album

- [ ] **Make Upload work with Cloudinary**
  - Right now `Upload.jsx` sends the photo as a data URL with no `imageKey`, and the backend rejects it with a 400
  - New flow:
    1. `POST /api/v1/upload-signature` → get the signature, timestamp, folder and other signed fields
    2. Upload the file straight to Cloudinary using that signature
    3. `POST /api/v1/memories` with `imageURL` = Cloudinary `secure_url` and `imageKey` = Cloudinary `public_id`
  - Show upload progress and an error if any step fails
  - Done when: a new memory saves and its photo loads from `res.cloudinary.com`

## 2. Use the backend features you built

- [ ] **Pagination ("Load more")**
  - Call `/yourmemories?cursor=<nextCursor>` and add the results to the end of the list
  - Hide the button when `nextCursor` is `null`
  - Done when: more than 20 memories can all be reached

- [ ] **Memory page works from a direct link**
  - In `MemoryDetail.jsx`, if the memory isn't in the loaded list, fetch `GET /api/v1/memories/:id`
  - Show "not found" on a 404 and an error message on a 400
  - Done when: refreshing `/memory/<id>` on an older memory still shows it

- [ ] **Search covers every memory**
  - Search only filters memories that are already loaded
  - Option A: load all pages before searching
  - Option B (later): add a search endpoint on the backend
  - Done when: searching finds a memory that wasn't on the first page

- [ ] **Show the user's real name**
  - Call `GET /api/v1/userinfo` and replace the hardcoded "Karma's world" on Home with the first name (fall back to "Your world")

## 3. Smaller fixes

- [ ] **No sample memories for real users**
  - `Home.jsx` shows `demoMemories` whenever the list is empty, even when signed in
  - Show `EmptyState` instead (only show the samples when signed out or `VITE_DEMO=true`)

- [ ] **Show errors instead of failing silently**
  - Failed fetches only go to `console.error`
  - Add an `error` value to `MemoriesContext` and show a message with a Retry button

- [ ] **Handle the caption status**
  - The backend has `captionStatus` (`pending` / `failed` / `done`), but nothing generates captions yet
  - Hide the caption or show "Caption coming soon" until it is `done`

## 4. Before shipping

- [ ] Confirm `VITE_DEMO` is not set in production
- [ ] Set `CLIENT_URL` in the backend `.env` to the real frontend URL (used by CORS)
- [ ] Test the auth flows with a real account: Google login, sign-up email code, password reset, "Remember me" after a browser restart
- [ ] Delete `lib/demoMemories.js` and the sample photos once real uploads work
