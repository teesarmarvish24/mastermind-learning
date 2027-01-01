import { describe, expect, it } from "vitest";
import { safeRedirect } from "@/lib/safe-redirect";

describe("safeRedirect", () => {
  it("keeps paths on this site", () => {
    expect(safeRedirect("/modules/encoding?x=1#top")).toBe("/modules/encoding?x=1#top");
  });
  it.each([null, undefined, "", "//evil.example", "/\\evil.example", "/\t/evil.example", "/.//evil.example", "https://evil.example", "javascript:alert(1)"])(
    "refuses %j",
    (target) => expect(safeRedirect(target)).toBe("/dashboard")
  );
});
