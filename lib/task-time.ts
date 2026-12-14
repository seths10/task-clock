// Helpers for turning the form's "HH:MM" strings into task dates and back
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
