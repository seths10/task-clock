import { describe, expect, it } from "vitest";
import { get12HourTimeFrom24HourTime } from "@/lib/utils";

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
