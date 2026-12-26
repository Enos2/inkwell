// Project: Inkwell
// Location: backend/tests/video.test.ts
// Purpose: Only real YouTube and Vimeo links may be embedded in a chapter.

import { describe, expect, it } from "vitest";
import { parseVideoUrl } from "../utils/video";

describe("video links", () => {
  it("accepts the common YouTube forms", () => {
    for (const link of [
      "https://youtu.be/dQw4w9WgXcQ",
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/shorts/dQw4w9WgXcQ",
    ]) {
      expect(parseVideoUrl(link)?.embedUrl).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    }
  });

  it("refuses other sites, insecure links and nonsense", () => {
    expect(parseVideoUrl("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
    expect(parseVideoUrl("not a link")).toBeNull();
  });
});
