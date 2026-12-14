import { z } from "zod";

// "HH:MM" on a 24-hour clock, which is what <input type="time"> produces.
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

export const AddTaskFormSchema = z.object({
  // trim() so a name made only of spaces doesn't count as a task.
  task: z.string().trim().min(2, {
    message: "Task must be at least 2 characters.",
  }),
  startTime: z
    .string()
    .min(1, { message: "Pick a start time" })
    .regex(TIME_FORMAT, { message: "Enter a valid time" }),
  endTime: z
    .string()
    .min(1, { message: "Pick an end time" })
    .regex(TIME_FORMAT, { message: "Enter a valid time" }),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, {
    message: "Invalid color format. Use #RRGGBB",
  }).optional(),
}).refine((data) => data.startTime !== data.endTime, {
  // An end time earlier than the start time is allowed: the task crosses
  // midnight (e.g. 22:00 to 01:00) and is drawn around the 24-hour dial.
  message: "End time must be different from start time",
  path: ["endTime"], // This will associate the error with the endTime field
});

export type AddTaskValues = z.infer<typeof AddTaskFormSchema>;
