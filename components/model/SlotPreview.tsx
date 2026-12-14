import * as React from "react";
import {
  getCoordinatesForAngle,
  getLargeArcFlag,
  minutesToAngle,
} from "@/lib/clock-math";
import {
  endsNextDay,
  formatDuration,
  formatTaskTime,
  fromMinutes,
  getDurationMinutes,
  timeOnDay,
} from "@/lib/task-time";

const PREVIEW_COLOR = "#14b8a6";

type SlotPreviewProps = {
  // Minutes since midnight.
  start: number;
  end: number;
  size: number;
  // Show the "9:00 PM → 11:30 PM" box in the middle while picking.
  showLabel: boolean;
};

// The dashed arc drawn while a slot is being picked on the clock, and while
// the add-task panel is open, so the user can see where the task will go.
export default function SlotPreview({
  start,
  end,
  size,
  showLabel,
}: SlotPreviewProps) {
  const center = size / 2;
  const radius = size / 2 - 20;
  const startAngle = minutesToAngle(start);
  const endAngle = minutesToAngle(end);
  const startPoint = getCoordinatesForAngle(startAngle, radius, center);
  const endPoint = getCoordinatesForAngle(endAngle, radius, center);

  const startTime = fromMinutes(start);
  const endTime = fromMinutes(end);
  const hasEnd = start !== end;
  const details = hasEnd
    ? `${formatDuration(getDurationMinutes(startTime, endTime))}${
        endsNextDay(startTime, endTime) ? " · ends next day" : ""
      }`
    : "Click again to set the end";

  return (
    <g pointerEvents="none">
      {hasEnd && (
        <path
          d={[
            `M ${startPoint.x} ${startPoint.y}`,
            `A ${radius} ${radius} 0 ${getLargeArcFlag(
              startAngle,
              endAngle
            )} 1 ${endPoint.x} ${endPoint.y}`,
          ].join(" ")}
          fill="none"
          stroke={PREVIEW_COLOR}
          strokeOpacity={0.7}
          strokeWidth={10}
          strokeDasharray="6 4"
        />
      )}
      <circle cx={startPoint.x} cy={startPoint.y} r={6} fill={PREVIEW_COLOR} />
      {hasEnd && (
        <circle cx={endPoint.x} cy={endPoint.y} r={6} fill={PREVIEW_COLOR} />
      )}

      {showLabel && (
        <g>
          <rect
            x={center - 100}
            y={center - 26}
            width={200}
            height={52}
            rx={10}
            fill="#222223"
          />
          <text
            x={center}
            y={center - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#fff"
            fontSize={15}
          >
            {formatTaskTime(timeOnDay(startTime))}
            {hasEnd && ` → ${formatTaskTime(timeOnDay(endTime))}`}
          </text>
          <text
            x={center}
            y={center + 13}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#ccc"
            fontSize={11}
          >
            {details}
          </text>
        </g>
      )}
    </g>
  );
}
