// Helpers for turning the panel's "HH:MM" strings into task dates and back
// into text. Everything here uses the viewer's local time zone: setHours and
// toLocaleTimeString both work in local time, never UTC.

// Builds a Date for today (based on `now`) at the given "HH:MM", local time.
export const timeOnDay = (time: string, now: Date = new Date()) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date(now);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// True when the end time is earlier than the start time, e.g. 22:00 to 01:00,
// which means the task runs past midnight into the next day.
export const endsNextDay = (startTime: string, endTime: string) =>
  startTime !== "" && endTime !== "" && endTime < startTime;

// Turns the form's start and end times into the dates we store for a task.
export const toTaskTimes = (
  startTime: string,
  endTime: string,
  now: Date = new Date()
) => {
  const start = timeOnDay(startTime, now);
  const end = timeOnDay(endTime, now);

  if (endsNextDay(startTime, endTime)) {
    end.setDate(end.getDate() + 1);
  }

  return { startTime: start, endTime: end };
};

// Formats a task time in the viewer's own time zone and locale,
// e.g. "9:05 AM" in the US or "09:05" in the UK.
export const formatTaskTime = (date: Date, locale?: string) =>
  date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

// The add-task panel and the clock both move in 15-minute steps.
export const TIME_STEP_MINUTES = 15;

const MINUTES_PER_DAY = 24 * 60;

// "HH:MM" to minutes since midnight, e.g. "01:30" is 90.
export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Minutes since midnight to "HH:MM". Wraps around the day in both
// directions, so 1440 + 30 is "00:30" and -15 is "23:45".
export const fromMinutes = (minutes: number) => {
  const wrapped =
    ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / 60);
  const mins = wrapped % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

// Moves a time forwards or backwards, e.g. ("23:45", 30) is "00:15".
export const shiftTime = (time: string, deltaMinutes: number) =>
  fromMinutes(toMinutes(time) + deltaMinutes);

// How long a task lasts, going forwards from start to end, so an overnight
// task like 22:00 to 01:00 is 180 minutes, not -1260.
export const getDurationMinutes = (startTime: string, endTime: string) =>
  (toMinutes(endTime) - toMinutes(startTime) + MINUTES_PER_DAY) %
  MINUTES_PER_DAY;

// 90 is "1h 30m", 45 is "45m", 120 is "2h".
export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

// Rounds `now` up to the next step, e.g. 09:07 becomes "09:15". Used as the
// panel's default start time.
export const nextStepAfter = (now: Date, step = TIME_STEP_MINUTES) =>
  fromMinutes(
    Math.ceil((now.getHours() * 60 + now.getMinutes()) / step) * step
  );
