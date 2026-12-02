import express from "express";
const app = express();
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import { globalLimiter } from "./middleware/ratelimit.middleware.js";
import { notFoundHandler, errorHandler } from "./middleware/error.middleware.js";

// Railway puts a proxy in front of the app: trust that one hop so req.ip is the real user's IP
// (without this, the rate limiter sees the proxy's IP and every user shares one limit)
app.set("trust proxy", 1);

// security headers first (also removes X-Powered-By so we don't advertise Express)
app.use(helmet());

// allow the frontend to call the API (set CLIENT_URL in .env, defaults to Vite dev server)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// json parser and clerk middleware
// 10kb is plenty: images go straight to cloudinary, memories are only small JSON
app.use(express.json({ limit: "10kb" }));
app.use(clerkMiddleware());

// one rate limit for every route (the stricter writeLimiter is added on the expensive routes themselves)
app.use(globalLimiter);

// import statements of routes
import userInfoRoute from "./routes/userinfo.route.js";
// upload memory route
import userMemories from "./routes/memory.route.js";
// upload signature route
import uploadRoute from "./routes/upload.route.js";

// default route set up
app.get("/Welcome", (req, res) => {
  res.json({
    Message: "Welcome to the backend Server for Memoria",
  });
});

//mount on routes
app.use("/api/v1", userInfoRoute);
app.use("/api/v1", userMemories);
app.use("/api/v1", uploadRoute);

// these two stay last: no route matched → 404, anything that threw → error handler
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
