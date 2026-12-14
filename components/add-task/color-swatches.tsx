"use client";

export const TASK_COLORS = [
  { name: "Orange", value: "#f97316" },
  { name: "Yellow", value: "#eab308" },
  { name: "Green", value: "#22c55e" },
  { name: "Teal", value: "#14b8a6" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Purple", value: "#8b5cf6" },
  { name: "Pink", value: "#ec4899" },
  { name: "Red", value: "#ef4444" },
];

export const randomTaskColor = () =>
  TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)].value;

type ColorSwatchesProps = {
  value: string;
  onChange: (value: string) => void;
};

// A row of colour dots. They're real radio buttons (hidden with sr-only and
// drawn as dots), so Tab reaches the group and the arrow keys move between
// colours for free. The last dot opens the browser's colour picker for any
// other colour.
export function ColorSwatches({ value, onChange }: ColorSwatchesProps) {
  const isCustom = !TASK_COLORS.some((color) => color.value === value);

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-black/80 dark:text-white/80">
        Colour
      </legend>
      <div className="flex flex-wrap items-center gap-2">
        {TASK_COLORS.map((color) => (
          <label key={color.value} className="cursor-pointer">
            <input
              type="radio"
              name="task-color"
              value={color.value}
              checked={value === color.value}
              onChange={() => onChange(color.value)}
              aria-label={color.name}
              className="peer sr-only"
            />
            <span
              style={{ backgroundColor: color.value }}
              className="block h-7 w-7 rounded-full ring-offset-2 ring-offset-white dark:ring-offset-black peer-checked:ring-2 peer-checked:ring-black dark:peer-checked:ring-white peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500"
            />
          </label>
        ))}

        <label
          title="Pick any colour"
          className={`relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border border-black/20 dark:border-white/30 ring-offset-2 ring-offset-white dark:ring-offset-black focus-within:ring-2 focus-within:ring-teal-500 ${
            isCustom ? "ring-2 ring-black dark:ring-white" : ""
          }`}
          style={{
            background: isCustom
              ? value
              : "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
          }}
        >
          <input
            type="color"
            aria-label="Custom colour"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </fieldset>
  );
}
