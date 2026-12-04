// Project: Inkwell
// Location: frontend/src/lib/api.ts
// Purpose: The one place the website talks to the Inkwell backend. api() sends a
// request, includes the login cookie, and turns a failed reply into an ApiError
// with a message that is safe to show to people. The backend address comes from
// NEXT_PUBLIC_API_URL (see frontend/.env.local).

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

type ErrorReply = {
  error?: string;
  details?: { field?: string; message?: string }[];
};

// For checks that failed on the backend, shows the first specific problem
// (for example "Password must be at least 8 characters").
function messageFrom(reply: ErrorReply | null): string {
  const detail = reply?.details?.[0]?.message;
  if (detail) return detail;
  if (reply?.error) return reply.error;
  return "Something went wrong. Please try again.";
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const hasBody = options.body !== undefined;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      credentials: "include",
      cache: "no-store",
      headers: hasBody ? { "Content-Type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      "Cannot reach Inkwell right now. Check your connection and try again.",
      0
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(messageFrom(data as ErrorReply | null), response.status);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

// Location: frontend/src/lib/api.ts
// End of file: api.ts
