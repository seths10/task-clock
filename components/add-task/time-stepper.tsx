"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  TIME_STEP_MINUTES,
  formatTaskTime,
  shiftTime,
  timeOnDay,
} from "@/lib/task-time";

type TimeStepperProps = {
  id: string;
  label: string;
  // "HH:MM" on a 24-hour clock, the same format the schema checks.
  value: string;
  onChange: (value: string) => void;
};

// Picks a time with two columns, hours and minutes, each with up and down
// arrows. Hours move by 1 and minutes by 15, and both wrap around midnight
// (23:45 + 15 minutes is 00:00), just like the 24-hour dial.
export function TimeStepper({ id, label, value, onChange }: TimeStepperProps) {
  const [hours, minutes] = value.split(":");
  const readable = formatTaskTime(timeOnDay(value));

  const columns = [
    { name: "hours", text: hours, step: 60, max: 23 },
    { name: "minutes", text: minutes, step: TIME_STEP_MINUTES, max: 59 },
  ];

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className="flex flex-col items-center gap-1 rounded-xl border border-black/10 dark:border-white/10 bg-white/40 dark:bg-white/5 px-2 py-2"
    >
      <span
        id={`${id}-label`}
        className="text-xs font-medium uppercase tracking-wide text-black/60 dark:text-white/60"
      >
        {label}
      </span>

      <div className="flex items-center gap-1">
        {columns.map((column, index) => (
          <React.Fragment key={column.name}>
            {index === 1 && (
              <span aria-hidden="true" className="text-2xl font-medium">
                :
              </span>
            )}
            <div className="flex flex-col items-center">
              <StepButton
                label={`${label} ${column.name} up`}
                onClick={() => onChange(shiftTime(value, column.step))}
              >
                <ChevronUp size={18} />
              </StepButton>

              {/* A spinbutton is the ARIA role for "a number you step up and
                  down". It can be focused with Tab and changed with the arrow
                  keys, and screen readers announce the full time. */}
              <div
                role="spinbutton"
                tabIndex={0}
                aria-label={`${label} ${column.name}`}
                aria-valuenow={Number(column.text)}
                aria-valuemin={0}
                aria-valuemax={column.max}
                aria-valuetext={readable}
                onKeyDown={(event) => {
                  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                    event.preventDefault();
                    const direction = event.key === "ArrowUp" ? 1 : -1;
                    onChange(shiftTime(value, direction * column.step));
                  }
                }}
                className="w-12 rounded-md py-0.5 text-center text-2xl font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                {column.text}
              </div>

              <StepButton
                label={`${label} ${column.name} down`}
                onClick={() => onChange(shiftTime(value, -column.step))}
              >
                <ChevronDown size={18} />
              </StepButton>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* The columns are 24-hour, like the dial; this shows the same time in
          the viewer's own format, e.g. "9:15 PM". */}
      <span className="text-xs text-black/60 dark:text-white/60">
        {readable}
      </span>
    </div>
  );
}

// The arrow buttons are for mouse and touch. They're left out of the Tab
// order (tabIndex -1) because the spinbutton already handles the keyboard,
// which keeps tabbing through the panel short.
function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      onClick={onClick}
      className="flex h-8 w-12 items-center justify-center rounded-md text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
    >
      {children}
    </button>
  );
}
