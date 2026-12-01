// rate limiters: stop one client from flooding the server with requests
// note: counts are kept in memory, so they reset when the server restarts and aren't shared between multiple server instances
import { rateLimit } from "express-rate-limit";
import { getAuth } from "@clerk/express";

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// applies to every route, mounted once in app.js
// keyed by IP (the default), since most of these requests can come from anyone
export const globalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 300,
  standardHeaders: "draft-8", // sends one RateLimit header so the client can see how many requests are left
  legacyHeaders: false, // skip the old X-RateLimit-* headers
  message: { error: "Too many requests, try again later" }, // an object here makes the 429 JSON, like the rest of the API
});

// stricter limit for the expensive routes: upload signatures (Cloudinary storage) and creating memories (database writes)
// keyed by the clerk userId instead of IP, so people sharing one wifi don't block each other
// has to run AFTER requireUserAuth, so userId is always there
export const writeLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => getAuth(req).userId,
  message: { error: "Too many uploads, try again later" },
});
