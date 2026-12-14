import { describe, expect, it } from "vitest";
import {
  angleToMinutes,
  getAngle,
  getAngleFromPoint,
  getCoordinatesForAngle,
  getLargeArcFlag,
  minutesToAngle,
} from "@/lib/clock-math";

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

  it("rounds to 2 decimal places so server and browser agree", () => {
    const { x, y } = getCoordinatesForAngle(37, radius, center);
    expect(x).toBe(Math.round(x * 100) / 100);
    expect(y).toBe(Math.round(y * 100) / 100);
  });

  it("always lands exactly `radius` away from the centre", () => {
    for (const angle of [0, 37, 133.5, 222, 359]) {
      const { x, y } = getCoordinatesForAngle(angle, radius, center);
      expect(Math.hypot(x - center, y - center)).toBeCloseTo(radius, 1);
    }
  });
});

describe("getLargeArcFlag", () => {
  it("uses the small arc for spans up to half the dial", () => {
    expect(getLargeArcFlag(0, 90)).toBe(0); // 00:00 to 06:00
    expect(getLargeArcFlag(90, 270)).toBe(0); // exactly 12 hours
  });

  it("uses the large arc for spans over half the dial", () => {
    expect(getLargeArcFlag(15, 300)).toBe(1); // 01:00 to 20:00
  });

  it("handles tasks that cross midnight", () => {
    expect(getLargeArcFlag(330, 15)).toBe(0); // 22:00 to 01:00, 3 hours
    expect(getLargeArcFlag(300, 285)).toBe(1); // 20:00 to 19:00, 23 hours
  });
});

describe("getAngleFromPoint", () => {
  const center = 300;

  it("reads the top, right, bottom and left of the dial", () => {
    expect(getAngleFromPoint(300, 100, center)).toBeCloseTo(0);
    expect(getAngleFromPoint(500, 300, center)).toBeCloseTo(90);
    expect(getAngleFromPoint(300, 500, center)).toBeCloseTo(180);
    expect(getAngleFromPoint(100, 300, center)).toBeCloseTo(270);
  });

  it("never returns a negative angle", () => {
    // Just left of the top is 359°, not -1°.
    const angle = getAngleFromPoint(299, 100, center);
    expect(angle).toBeGreaterThan(359);
    expect(angle).toBeLessThan(360);
  });

  it("undoes getCoordinatesForAngle", () => {
    for (const angle of [0, 15, 97.5, 180, 271, 345]) {
      const { x, y } = getCoordinatesForAngle(angle, 250, center);
      expect(getAngleFromPoint(x, y, center)).toBeCloseTo(angle, 1);
    }
  });
});

describe("angleToMinutes", () => {
  it("undoes getAngle for every 15-minute step of the day", () => {
    for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
      const time = at(Math.floor(minutes / 60), minutes % 60);
      expect(angleToMinutes(getAngle(time), 15)).toBe(minutes);
    }
  });

  it("snaps to the nearest step", () => {
    expect(angleToMinutes(91, 15)).toBe(6 * 60); // 06:04 snaps to 06:00
    expect(angleToMinutes(92, 15)).toBe(6 * 60 + 15); // 06:08 snaps to 06:15
  });

  it("wraps just before midnight round to 00:00, not 24:00", () => {
    expect(angleToMinutes(359, 15)).toBe(0);
    expect(angleToMinutes(357, 15)).toBe(23 * 60 + 45);
  });
});

describe("minutesToAngle", () => {
  it("is the same scale as getAngle", () => {
    expect(minutesToAngle(0)).toBe(0);
    expect(minutesToAngle(6 * 60)).toBe(90);
    expect(minutesToAngle(22 * 60 + 30)).toBe(getAngle(at(22, 30)));
  });
});
