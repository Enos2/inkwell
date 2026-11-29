// Project: Inkwell
// Location: backend/middleware/requestLogger.ts
// Purpose: Writes one line to the log for every request: the method, the path,
// the result number and how many milliseconds it took. The part of the address
// after "?" is left out, and the health check is skipped so the log stays
// readable. On a host like Render these lines appear in the service's Logs tab.

import type { RequestHandler } from "express";

export const requestLogger: RequestHandler = (req, res, next) => {
  const started = process.hrtime.bigint();

  res.on("finish", () => {
    const path = req.originalUrl.split("?")[0];
    if (path.startsWith("/api/health")) return;

    const milliseconds = Number(process.hrtime.bigint() - started) / 1_000_000;
    console.log(
      `${req.method} ${path} ${res.statusCode} ${milliseconds.toFixed(0)}ms`
    );
  });

  next();
};

// Location: backend/middleware/requestLogger.ts
// End of file: requestLogger.ts