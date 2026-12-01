// catch-all handlers, mounted in app.js AFTER every route so the API always answers in JSON

// runs only when no route matched the request
export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

// express knows this is an error handler because it has 4 parameters, so keep `next` even though it's unused
// it catches errors thrown by middleware (like express.json) and, in express 5, rejected promises from async routes
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // express.json couldn't parse the body, e.g. {bad json
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  // body bigger than the express.json limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body too large" });
  }

  // anything else is our fault: log the details, but never send err.message to the client (it can leak internals)
  console.error("Unhandled error", err);
  return res.status(500).json({ error: "Something went wrong" });
};
