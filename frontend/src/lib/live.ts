// Project: Inkwell
// Location: frontend/src/lib/live.ts
// Purpose: One shared live connection to the backend for the whole page. Any part
// of the website can call subscribeLive("notification", handler) or
// subscribeLive("message", handler) to hear about new things the moment they
// happen. The connection opens when the first part subscribes and closes when the
// last one leaves, so a browser tab never holds more than one. The backend only
// allows a few live connections per person, so sharing one matters.

import { API_URL } from "./api";

type Handler = (data: unknown) => void;

const handlers = new Map<string, Set<Handler>>();
const attached = new Set<string>();
let source: EventSource | null = null;

function attach(name: string) {
  if (!source || attached.has(name)) return;
  attached.add(name);

  source.addEventListener(name, (event) => {
    const listeners = handlers.get(name);
    if (!listeners) return;

    let data: unknown = null;
    try {
      data = JSON.parse((event as MessageEvent<string>).data);
    } catch {
      data = null;
    }
    for (const listener of [...listeners]) listener(data);
  });
}

// Returns a function that stops listening.
export function subscribeLive(name: string, handler: Handler): () => void {
  let listeners = handlers.get(name);
  if (!listeners) {
    listeners = new Set();
    handlers.set(name, listeners);
  }
  listeners.add(handler);

  if (!source) {
    source = new EventSource(`${API_URL}/live`, { withCredentials: true });
    attached.clear();
  }
  attach(name);

  return () => {
    listeners.delete(handler);
    if (listeners.size === 0 && handlers.get(name) === listeners) {
      handlers.delete(name);
    }
    if (handlers.size === 0 && source) {
      source.close();
      source = null;
      attached.clear();
    }
  };
}

// Location: frontend/src/lib/live.ts
// End of file: live.ts
