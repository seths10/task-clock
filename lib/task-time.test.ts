import { afterEach, describe, expect, it } from "vitest";
import {
  endsNextDay,
  formatTaskTime,
  timeOnDay,
  toTaskTimes,
} from "@/lib/task-time";

// vitest.config.ts runs the tests in Asia/Kolkata (UTC+5:30), so any code that
// quietly used UTC instead of local time would be off by 5.5 hours and fail.
// Node also lets us change process.env.TZ while running, which these tests use
// to check a few more zones, including ones with daylight saving time.
const ZONES = [
  "UTC",
  "Africa/Accra",
  "America/Los_Angeles",
  "Asia/Kolkata",
  "Pacific/Auckland",
];
const defaultZone = process.env.TZ;

afterEach(() => {
  process.env.TZ = defaultZone;
});

describe("test setup", () => {
  it("runs in a non-UTC time zone", () => {
    // Midnight UTC is 05:30 in Kolkata.
    const midnightUtc = new Date(Date.UTC(2026, 11, 14, 0, 0));
    expect(midnightUtc.getHours()).toBe(5);
    expect(midnightUtc.getMinutes()).toBe(30);
  });
});

describe.each(ZONES)("in %s", (zone) => {
  it("reads HH:MM as local time, not UTC", () => {
    process.env.TZ = zone;
    const now = new Date(2026, 11, 14, 12, 0);
    const date = timeOnDay("09:05", now);

    expect(date.getHours()).toBe(9);
    expect(date.getMinutes()).toBe(5);
    expect(date.getDate()).toBe(14);
  });

  it("moves the end of an overnight task to the next day", () => {
    process.env.TZ = zone;
    const now = new Date(2026, 11, 14, 12, 0);
    const { startTime, endTime } = toTaskTimes("22:00", "01:00", now);

    expect(startTime.getDate()).toBe(14);
    expect(startTime.getHours()).toBe(22);
    expect(endTime.getDate()).toBe(15);
    expect(endTime.getHours()).toBe(1);
  });

  it("keeps the same local time after saving to and loading from storage", () => {
    process.env.TZ = zone;
    const { startTime } = toTaskTimes("23:30", "23:45");

    // localStorage stores dates as ISO strings in UTC; reading them back with
    // new Date() turns them into local time again.
    const restored = new Date(JSON.parse(JSON.stringify(startTime)));

    expect(restored.getHours()).toBe(23);
    expect(restored.getMinutes()).toBe(30);
  });

  it("formats the time the viewer picked", () => {
    process.env.TZ = zone;
    const date = timeOnDay("21:07", new Date(2026, 11, 14));

    expect(formatTaskTime(date, "en-US")).toBe("9:07 PM");
    expect(formatTaskTime(date, "en-GB")).toBe("21:07");
  });
});

describe("formatTaskTime", () => {
  const at = (time: string) => timeOnDay(time, new Date(2026, 11, 14));

  it("zero-pads minutes and shows midnight and noon as 12", () => {
    expect(formatTaskTime(at("09:05"), "en-US")).toBe("9:05 AM");
    expect(formatTaskTime(at("00:30"), "en-US")).toBe("12:30 AM");
    expect(formatTaskTime(at("12:45"), "en-US")).toBe("12:45 PM");
    expect(formatTaskTime(at("23:59"), "en-US")).toBe("11:59 PM");
  });
});

describe("toTaskTimes", () => {
  it("keeps a normal task on the same day", () => {
    const now = new Date(2026, 11, 14, 8, 0);
    const { startTime, endTime } = toTaskTimes("09:00", "10:30", now);

    expect(startTime.getDate()).toBe(14);
    expect(endTime.getDate()).toBe(14);
    expect(endTime.getTime() - startTime.getTime()).toBe(90 * 60 * 1000);
  });

  it("does not change the `now` date it is given", () => {
    const now = new Date(2026, 11, 14, 8, 0);
    toTaskTimes("22:00", "01:00", now);

    expect(now.getHours()).toBe(8);
    expect(now.getDate()).toBe(14);
  });
});

describe("endsNextDay", () => {
  it("is true only when the end is earlier than the start", () => {
    expect(endsNextDay("22:00", "01:00")).toBe(true);
    expect(endsNextDay("09:00", "10:00")).toBe(false);
    expect(endsNextDay("09:00", "09:00")).toBe(false);
  });

  it("is false while a time is still empty", () => {
    expect(endsNextDay("22:00", "")).toBe(false);
    expect(endsNextDay("", "01:00")).toBe(false);
  });
});
