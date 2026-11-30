// Project: Inkwell
// Location: backend/routes/live.routes.ts
// Purpose: The address GET /api/live. A logged-in person opens it once and keeps
// it open: the server then pushes events as they happen ("notification" when
// something new arrives for them, "message" when someone writes to them) instead
// of the website asking again and again. A browser connects with EventSource.
// Each connection lasts at most 30 minutes, then the browser reconnects by
// itself, which also checks that the login is still valid (so "log out
// everywhere" takes effect).

import { Router } from "express";
import { authenticate, getAuthUser } from "../middleware/auth";
import {
  addClient,
  formatEvent,
  removeClient,
} from "../utils/liveHub";

export const liveRouter = Router();

const MAX_CONNECTION_MS = 30 * 60 * 1000;

liveRouter.get("/", authenticate, (req, res) => {
  const user = getAuthUser(res);

  res.status(200).set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    // Stops hosts and proxies from holding the events back.
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  // Tells the browser to wait 5 seconds before reconnecting, and that we are live.
  res.write("retry: 5000\n\n");
  res.write(formatEvent("ready", { userId: user.id }));

  addClient(user.id, res);

  const endTimer = setTimeout(() => res.end(), MAX_CONNECTION_MS);
  endTimer.unref();

  req.on("close", () => {
    clearTimeout(endTimer);
    removeClient(user.id, res);
  });
});

// Location: backend/routes/live.routes.ts
// End of file: live.routes.ts