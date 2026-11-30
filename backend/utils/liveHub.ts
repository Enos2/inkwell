// Project: Inkwell
// Location: backend/utils/liveHub.ts
// Purpose: The switchboard for live updates. Every browser that has the live
// stream open is a "client" listed under its user. When something happens (a new
// notification, a new message) the backend calls publishToUser and the event is
// pushed to that person's open connections at once. It works with any object
// that can write and end (so it is easy to test), keeps at most 5 connections
// per person (the oldest is closed), and sends a small "ping" every 25 seconds
// so hosts and networks do not close quiet connections. IMPORTANT: this list
// lives in the memory of ONE server. That is fine for a single server (like the
// free Render plan); with several servers it needs a shared message system.

export type SseClient = { write(chunk: string): unknown; end(): unknown };

const MAX_CONNECTIONS_PER_USER = 5;
const PING_EVERY_MS = 25_000;

const clients = new Map<string, Set<SseClient>>();
let heartbeat: NodeJS.Timeout | undefined;

export function formatEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function safeEnd(client: SseClient): void {
  try {
    client.end();
  } catch {
    // The connection was already closed.
  }
}

function safeWrite(userId: string, client: SseClient, chunk: string): boolean {
  try {
    client.write(chunk);
    return true;
  } catch {
    removeClient(userId, client);
    return false;
  }
}

export function addClient(userId: string, client: SseClient): void {
  const set = clients.get(userId) ?? new Set<SseClient>();

  while (set.size >= MAX_CONNECTIONS_PER_USER) {
    const [oldest] = set;
    set.delete(oldest);
    safeEnd(oldest);
  }

  set.add(client);
  clients.set(userId, set);

  if (!heartbeat) {
    heartbeat = setInterval(broadcastPing, PING_EVERY_MS);
    heartbeat.unref();
  }
}

export function removeClient(userId: string, client: SseClient): void {
  const set = clients.get(userId);
  if (!set) return;
  set.delete(client);
  if (set.size === 0) clients.delete(userId);
}

// Returns how many open connections received the event.
export function publishToUser(userId: string, event: string, data: unknown): number {
  const set = clients.get(userId);
  if (!set) return 0;

  const chunk = formatEvent(event, data);
  let delivered = 0;
  for (const client of [...set]) {
    if (safeWrite(userId, client, chunk)) delivered += 1;
  }
  return delivered;
}

export function publishToMany(
  userIds: Iterable<string>,
  event: string,
  data: unknown
): number {
  let delivered = 0;
  for (const userId of userIds) {
    delivered += publishToUser(userId, event, data);
  }
  return delivered;
}

// A comment line: browsers ignore it, but it keeps the connection alive.
export function broadcastPing(): void {
  for (const [userId, set] of [...clients]) {
    for (const client of [...set]) safeWrite(userId, client, ": ping\n\n");
  }
}

export function connectionCount(): number {
  let total = 0;
  for (const set of clients.values()) total += set.size;
  return total;
}

// Used when the server is shutting down.
export function closeAllClients(): void {
  for (const set of clients.values()) {
    for (const client of set) safeEnd(client);
  }
  clients.clear();
  if (heartbeat) {
    clearInterval(heartbeat);
    heartbeat = undefined;
  }
}

// Location: backend/utils/liveHub.ts
// End of file: liveHub.ts