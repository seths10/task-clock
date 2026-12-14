import { afterEach, describe, expect, it, vi } from "vitest";
import { generateRandomColor, get12HourTimeFrom24HourTime } from "@/lib/utils";

describe("get12HourTimeFrom24HourTime", () => {
  it("zero-pads single-digit minutes", () => {
    expect(get12HourTimeFrom24HourTime("09:05")).toBe("9:05 AM");
    expect(get12HourTimeFrom24HourTime("21:00")).toBe("9:00 PM");
  });

  it("shows midnight and noon as 12", () => {
    expect(get12HourTimeFrom24HourTime("00:30")).toBe("12:30 AM");
    expect(get12HourTimeFrom24HourTime("12:45")).toBe("12:45 PM");
  });

  it("handles the last minute of the day", () => {
    expect(get12HourTimeFrom24HourTime("23:59")).toBe("11:59 PM");
  });
});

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
