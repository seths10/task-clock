import { describe, expect, it } from "vitest";
import { AddTaskFormSchema } from "@/schema/schema";

const validTask = {
  task: "Write report",
  startTime: "09:00",
  endTime: "10:30",
};

// Returns the first error message for a field, or undefined if it's valid.
const errorFor = (input: unknown, field: string) => {
  const result = AddTaskFormSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
};

describe("AddTaskFormSchema", () => {
  it("accepts a normal task, with or without a colour", () => {
    expect(AddTaskFormSchema.safeParse(validTask).success).toBe(true);
    expect(
      AddTaskFormSchema.safeParse({ ...validTask, color: "#1a2B3c" }).success
    ).toBe(true);
  });

  it("requires a task name of at least 2 characters", () => {
    expect(errorFor({ ...validTask, task: "a" }, "task")).toBe(
      "Task must be at least 2 characters."
    );
  });

  it("ignores spaces around the task name", () => {
    expect(errorFor({ ...validTask, task: "   a  " }, "task")).toBe(
      "Task must be at least 2 characters."
    );
    const result = AddTaskFormSchema.safeParse({ ...validTask, task: " Gym " });
    expect(result.success && result.data.task).toBe("Gym");
  });

  it("asks for a time when one is missing", () => {
    expect(errorFor({ ...validTask, startTime: "" }, "startTime")).toBe(
      "Pick a start time"
    );
    expect(errorFor({ ...validTask, endTime: "" }, "endTime")).toBe(
      "Pick an end time"
    );
  });

  it("rejects times that aren't HH:MM on a 24-hour clock", () => {
    expect(errorFor({ ...validTask, endTime: "24:00" }, "endTime")).toBe(
      "Enter a valid time"
    );
    expect(errorFor({ ...validTask, endTime: "9:5" }, "endTime")).toBe(
      "Enter a valid time"
    );
  });

  it("rejects colours that aren't #RRGGBB", () => {
    for (const color of ["#abc", "#abcde", "red", "#gggggg"]) {
      expect(errorFor({ ...validTask, color }, "color")).toBe(
        "Invalid color format. Use #RRGGBB"
      );
    }
  });

  it("allows tasks that cross midnight", () => {
    const overnight = { ...validTask, startTime: "22:00", endTime: "01:00" };
    expect(AddTaskFormSchema.safeParse(overnight).success).toBe(true);
  });

  it("rejects a task whose start and end time are the same", () => {
    const zeroLength = { ...validTask, startTime: "09:00", endTime: "09:00" };
    expect(errorFor(zeroLength, "endTime")).toBe(
      "End time must be different from start time"
    );
  });
});
