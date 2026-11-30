// Project: Inkwell
// Location: backend/tests/live.test.ts
// Purpose: Tests for live updates (utils/liveHub): events reach the right person,
// a person never has more than 5 open connections, broken connections are
// dropped, and shutdown closes everything. Also tests the checks for co-author
// invitations (validators).

import { afterEach, describe, expect, it } from "vitest";
import {
  addClient,
  broadcastPing,
  closeAllClients,
  connectionCount,
  formatEvent,
  publishToMany,
  publishToUser,
  removeClient,
  type SseClient,
} from "../utils/liveHub";
import {
  collabMemberParamSchema,
  inviteCollaboratorSchema,
} from "../validators/collaboration.validator";

class FakeClient implements SseClient {
  received: string[] = [];
  ended = false;
  breakOnWrite = false;

  write(chunk: string): boolean {
    if (this.breakOnWrite) throw new Error("socket closed");
    this.received.push(chunk);
    return true;
  }

  end(): void {
    this.ended = true;
  }
}

afterEach(() => {
  closeAllClients();
});

describe("live hub", () => {
  it("formats an event the way browsers expect", () => {
    expect(formatEvent("notification", { message: "hi" })).toBe(
      'event: notification\ndata: {"message":"hi"}\n\n'
    );
  });

  it("sends an event only to the right person", () => {
    const mary = new FakeClient();
    const john = new FakeClient();
    addClient("mary", mary);
    addClient("john", john);

    expect(publishToUser("mary", "message", { n: 1 })).toBe(1);
    expect(mary.received).toHaveLength(1);
    expect(john.received).toHaveLength(0);
    expect(publishToUser("nobody", "message", {})).toBe(0);
  });

  it("reaches every open connection of one person", () => {
    const phone = new FakeClient();
    const laptop = new FakeClient();
    addClient("mary", phone);
    addClient("mary", laptop);
    expect(publishToUser("mary", "notification", {})).toBe(2);
    expect(connectionCount()).toBe(2);
  });

  it("sends one event to many people at once", () => {
    const a = new FakeClient();
    const b = new FakeClient();
    addClient("a", a);
    addClient("b", b);
    expect(publishToMany(["a", "b", "c"], "notification", {})).toBe(2);
  });

  it("never keeps more than 5 connections for one person", () => {
    const clients = Array.from({ length: 7 }, () => new FakeClient());
    for (const client of clients) addClient("mary", client);

    expect(connectionCount()).toBe(5);
    expect(clients[0].ended).toBe(true);
    expect(clients[1].ended).toBe(true);
    expect(clients[6].ended).toBe(false);
  });

  it("forgets a connection that closes or breaks", () => {
    const closing = new FakeClient();
    const broken = new FakeClient();
    addClient("mary", closing);
    addClient("john", broken);

    removeClient("mary", closing);
    expect(connectionCount()).toBe(1);

    broken.breakOnWrite = true;
    expect(publishToUser("john", "message", {})).toBe(0);
    expect(connectionCount()).toBe(0);
  });

  it("pings everyone and closes everything on shutdown", () => {
    const a = new FakeClient();
    const b = new FakeClient();
    addClient("a", a);
    addClient("b", b);

    broadcastPing();
    expect(a.received).toContain(": ping\n\n");
    expect(b.received).toContain(": ping\n\n");

    closeAllClients();
    expect(a.ended && b.ended).toBe(true);
    expect(connectionCount()).toBe(0);
  });
});

describe("co-author checks", () => {
  it("cleans the username of an invited writer", () => {
    expect(inviteCollaboratorSchema.parse({ username: "  Mary " }).username).toBe("mary");
    expect(inviteCollaboratorSchema.safeParse({ username: "" }).success).toBe(false);
    expect(inviteCollaboratorSchema.safeParse({}).success).toBe(false);
  });

  it("needs both ids to remove a co-author", () => {
    expect(collabMemberParamSchema.safeParse({ storyId: "s1", userId: "u1" }).success).toBe(true);
    expect(collabMemberParamSchema.safeParse({ storyId: "s1" }).success).toBe(false);
  });
});

// Location: backend/tests/live.test.ts
// End of file: live.test.ts