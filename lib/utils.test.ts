import { afterEach, describe, expect, it, vi } from "vitest";
import { generateRandomColor } from "@/lib/utils";

describe("generateRandomColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("pads small values to six hex digits", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(generateRandomColor()).toBe("#000000");

    vi.spyOn(Math, "random").mockReturnValue(0xabc / 0x1000000);
    expect(generateRandomColor()).toBe("#000abc");
  });

  it("can reach the brightest colour, #ffffff", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99999999);
    expect(generateRandomColor()).toBe("#ffffff");
  });

  it("always matches the #RRGGBB format the form expects", () => {
    for (let i = 0; i < 1000; i++) {
      expect(generateRandomColor()).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});
