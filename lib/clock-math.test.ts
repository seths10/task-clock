import { describe, expect, it } from "vitest";
import { getAngle, getCoordinatesForAngle } from "@/lib/clock-math";

// Builds a local-time Date for today at hh:mm.
const at = (hours: number, minutes = 0) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

describe("getAngle", () => {
  it("puts midnight at 0° and noon at 180°", () => {
    expect(getAngle(at(0))).toBe(0);
    expect(getAngle(at(12))).toBe(180);
  });

  it("moves 15° per hour on the 24-hour dial", () => {
    expect(getAngle(at(6))).toBe(90);
    expect(getAngle(at(18))).toBe(270);
  });

  it("includes minutes as a fraction of an hour", () => {
    expect(getAngle(at(6, 30))).toBe(97.5);
    expect(getAngle(at(23, 59))).toBeCloseTo(359.75);
  });
});

describe("getCoordinatesForAngle", () => {
  const center = 300;
  const radius = 100;

  it("places 0° at the top of the clock", () => {
    const { x, y } = getCoordinatesForAngle(0, radius, center);
    expect(x).toBeCloseTo(300);
    expect(y).toBeCloseTo(200);
  });

  it("goes clockwise: 90° right, 180° bottom, 270° left", () => {
    const right = getCoordinatesForAngle(90, radius, center);
    expect(right.x).toBeCloseTo(400);
    expect(right.y).toBeCloseTo(300);

    const bottom = getCoordinatesForAngle(180, radius, center);
    expect(bottom.x).toBeCloseTo(300);
    expect(bottom.y).toBeCloseTo(400);

    const left = getCoordinatesForAngle(270, radius, center);
    expect(left.x).toBeCloseTo(200);
    expect(left.y).toBeCloseTo(300);
  });

  it("always lands exactly `radius` away from the centre", () => {
    for (const angle of [0, 37, 133.5, 222, 359]) {
      const { x, y } = getCoordinatesForAngle(angle, radius, center);
      expect(Math.hypot(x - center, y - center)).toBeCloseTo(radius);
    }
  });
});
