// Everything here uses the viewer's local time, never UTC.

export const timeOnDay = (time: string, now: Date = new Date()) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date(now);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// e.g. 22:00 to 01:00 ends the next day.
export const endsNextDay = (startTime: string, endTime: string) =>
  startTime !== "" && endTime !== "" && endTime < startTime;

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

export const formatTaskTime = (date: Date, locale?: string) =>
  date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

export const TIME_STEP_MINUTES = 15;

const MINUTES_PER_DAY = 24 * 60;

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Wraps both ways: 1470 is "00:30", -15 is "23:45".
export const fromMinutes = (minutes: number) => {
  const wrapped =
    ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / 60);
  const mins = wrapped % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
};

export const shiftTime = (time: string, deltaMinutes: number) =>
  fromMinutes(toMinutes(time) + deltaMinutes);

// Forwards from start, so 22:00 to 01:00 is 180.
export const getDurationMinutes = (startTime: string, endTime: string) =>
  (toMinutes(endTime) - toMinutes(startTime) + MINUTES_PER_DAY) %
  MINUTES_PER_DAY;

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

// Rounds up, e.g. 09:07 becomes "09:15".
export const nextStepAfter = (now: Date, step = TIME_STEP_MINUTES) =>
  fromMinutes(
    Math.ceil((now.getHours() * 60 + now.getMinutes()) / step) * step
  );
