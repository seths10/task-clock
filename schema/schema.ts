import { z } from "zod";

// "HH:MM", 24-hour.
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

export const AddTaskFormSchema = z.object({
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
  // end < start is allowed: the task crosses midnight.
  message: "End time must be different from start time",
  path: ["endTime"], // This will associate the error with the endTime field
});

export type AddTaskValues = z.infer<typeof AddTaskFormSchema>;
