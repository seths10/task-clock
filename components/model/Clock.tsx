import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { Task, ClockProps } from "@/types";
import { useHydration } from "@/hooks/useHydration";
import {
  getAngle,
  getCoordinatesForAngle,
  getLargeArcFlag,
} from "@/lib/clock-math";
import { formatTaskTime, toMinutes } from "@/lib/task-time";
import { useSlotPicker } from "@/hooks/useSlotPicker";
import SlotPreview from "@/components/model/SlotPreview";

const HAND_COLOR = "#14b8a6";

const Clock: React.FC<ClockProps> = ({
  tasks,
  size,
  onDeleteTask,
  onSelectSlot,
  previewSlot,
}) => {
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const hydrated = useHydration();
  const [hoveredTask, setHoveredTask] = React.useState<Task | null>(null);
  const [hoverPosition, setHoverPosition] = React.useState<{
    x: number;
    y: number;
  } | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [deleteProgress, setDeleteProgress] = React.useState(0);

  const pressTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  const svgRef = React.useRef<SVGSVGElement>(null);
  const faceRef = React.useRef<SVGCircleElement>(null);
  const { selection, handlers } = useSlotPicker({
    svgRef,
    hitAreaRef: faceRef,
    center: size / 2,
    onSelectSlot,
  });

  // The slot to draw: the one being picked, else the one in the open panel.
  const preview = selection
    ? { start: selection.start, end: selection.end }
    : previewSlot
    ? {
        start: toMinutes(previewSlot.startTime),
        end: toMinutes(previewSlot.endTime),
      }
    : null;

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Stop any pending long-press delete if the clock unmounts mid-press.
  React.useEffect(() => {
    return () => {
      if (pressTimeoutRef.current) clearTimeout(pressTimeoutRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, []);

  // Pointer events (not mouse events) so press and hold also works on touch.
  const handleMouseDown = (
    task: Task,
    e: React.PointerEvent<SVGPathElement>
  ) => {
    if (e.button !== 0) return;
    setHoverPosition({ x: e.clientX, y: e.clientY });
    setIsDeleting(true);
    setDeleteProgress(0);

    progressIntervalRef.current = setInterval(() => {
      setDeleteProgress((prev) => Math.min(prev + 1, 100));
    }, 30);

    pressTimeoutRef.current = setTimeout(() => {
      clearInterval(progressIntervalRef.current!);
      setDeleteProgress(100);
      onDeleteTask(task);
      setIsDeleting(false);
      // The deleted arc is gone, so it will never fire onMouseLeave.
      // Clear the tooltip here instead of leaving it stuck on screen.
      setHoveredTask(null);
      setHoverPosition(null);
    }, 3000);
  };

  // resolvedTheme comes from the app's ThemeProvider, so the clock re-renders
  // when the theme changes. The server can't know the theme, so we wait until
  // after hydration to use it; otherwise the first browser render could
  // disagree with the server HTML (a hydration mismatch).
  const { resolvedTheme } = useTheme();
  const isDarkMode = hydrated && resolvedTheme === "dark";

  const handleMouseUp = () => {
    if (pressTimeoutRef.current) {
      clearTimeout(pressTimeoutRef.current);
      setIsDeleting(false);
      setDeleteProgress(0);
      clearInterval(progressIntervalRef.current!);
    }
  };

  const center = size / 2;
  const currentAngle = getAngle(currentTime);
  const currentHand = getCoordinatesForAngle(
    currentAngle,
    size / 2 - 30,
    center
  );

  return (
    // overflow-visible lets the 6AM/6PM labels, which sit just outside the
    // viewBox, show without making the SVG 500px wider than the clock.
    // max-width and height: auto let the clock shrink to fit small screens.
    // touch-none stops a drag on the clock from scrolling the page.
    <svg
      ref={svgRef}
      className="pt-6 overflow-visible touch-none select-none"
      style={{ maxWidth: "100%", height: "auto" }}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size + 25}`}
      {...handlers}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        stroke="#646464"
        strokeWidth={2}
        strokeLinejoin="round"
        r={size / 2 - 30}
        fill={isDarkMode ? "#1a1a1a" : "#ffffff80"}
      />

      {[...Array(24)].map((_, i) => {
        const hour = i === 0 ? 12 : i > 12 ? i - 12 : i;
        const ampm = i < 12 ? "AM" : "PM";
        const isMainHour = i === 12 || i === 0;
        const { x, y } = getCoordinatesForAngle(i * 15, size / 2 + 5, center);

        const lineEnd = getCoordinatesForAngle(i * 15, size / 2 - 30, center);
        return (
          <g key={i}>
            <line
              x1={size / 2}
              y1={size / 2}
              x2={lineEnd.x}
              y2={lineEnd.y}
              stroke={isDarkMode ? "#2dd4bf" : "#0d9488"}
              strokeOpacity={i % 6 === 0 ? 0.75 : 0.45}
              strokeWidth={0.75}
              strokeDasharray="4 4"
            />

            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={
                isMainHour
                  ? isDarkMode
                    ? "#ffffff"
                    : "#000000"
                  : !isDarkMode
                  ? "#000"
                  : "#888"
              }
              fontSize={isMainHour ? 14 : 10}
            >
              {`${hour}${ampm}`}
            </text>
          </g>
        );
      })}

      {/* An invisible circle over the face and the task ring. Pressing it
          starts picking a new slot; the task arcs are drawn on top of it,
          so pressing an arc still starts the long-press delete. */}
      <circle
        ref={faceRef}
        cx={size / 2}
        cy={size / 2}
        r={size / 2 - 15}
        fill="transparent"
        className={onSelectSlot ? "cursor-crosshair" : undefined}
      />

      {tasks.map((task) => {
        const startAngle = getAngle(task.startTime);
        const endAngle = getAngle(task.endTime);
        const radius = size / 2 - 20;
        const largeArcFlag = getLargeArcFlag(startAngle, endAngle);

        const start = getCoordinatesForAngle(startAngle, radius, center);
        const end = getCoordinatesForAngle(endAngle, radius, center);

        const isHovered = hoveredTask?.id === task.id;

        const d = [
          `M ${start.x} ${start.y}`,
          `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
        ].join(" ");

        return (
          <motion.path
            key={task.id}
            d={d}
            fill="none"
            cursor={isHovered ? "pointer" : "default"}
            // While a slot is being picked, clicks go through the arcs.
            pointerEvents={selection ? "none" : undefined}
            stroke={task.color}
            initial={{ strokeWidth: 10 }}
            animate={{ strokeWidth: isHovered ? 12 : 10 }}
            transition={{ duration: 0.2 }}
            onPointerEnter={() => {
              setHoveredTask(task);
              setHoverPosition({ x: size / 2, y: size / 2 });
            }}
            onPointerLeave={() => {
              setHoveredTask(null);
              setHoverPosition(null);
              // Moving off the arc cancels the long-press, like letting go.
              handleMouseUp();
            }}
            onPointerDown={(e) => handleMouseDown(task, e)}
            onPointerUp={handleMouseUp}
            // A long press on touch screens would open the context menu.
            onContextMenu={(e) => e.preventDefault()}
          />
        );
      })}

      {/* The server pre-renders at build time, so only draw the current-time
          hand once we're in the browser and know the real time. */}
      {hydrated && (
        <g pointerEvents="none">
          <line
            x1={center}
            y1={center}
            x2={currentHand.x}
            y2={currentHand.y}
            stroke={HAND_COLOR}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <motion.circle
            cx={currentHand.x}
            cy={currentHand.y}
            fill={HAND_COLOR}
            initial={{ r: 5, opacity: 0.5 }}
            animate={{ r: 14, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
          />
          <circle
            cx={currentHand.x}
            cy={currentHand.y}
            r={5}
            fill={HAND_COLOR}
            stroke={isDarkMode ? "#1a1a1a" : "#ffffff"}
            strokeWidth={2}
          />
          <circle
            cx={center}
            cy={center}
            r={5}
            fill={HAND_COLOR}
            stroke={isDarkMode ? "#1a1a1a" : "#ffffff"}
            strokeWidth={2}
          />
        </g>
      )}

      {preview && (
        <SlotPreview
          start={preview.start}
          end={preview.end}
          size={size}
          showLabel={selection !== null}
        />
      )}

      <AnimatePresence>
        {hoveredTask && hoverPosition && !selection && (
          <motion.g
            pointerEvents="none"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            {isDeleting && (
              <g>
                {(() => {
                  const startAngle = getAngle(hoveredTask.startTime);
                  const start = getCoordinatesForAngle(
                    startAngle,
                    size / 2 - 20,
                    center
                  );

                  return (
                    <>
                      <circle
                        cx={start.x - 75}
                        cy={start.y}
                        r="25"
                        stroke={isDarkMode ? "#fff" : "#000"}
                        strokeWidth="4"
                        fill="none"
                        strokeDasharray={Math.PI * 50}
                        strokeDashoffset={
                          ((100 - deleteProgress) / 100) * Math.PI * 50
                        }
                      />
                      <text
                        x={start.x - 75}
                        y={start.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isDarkMode ? "#fff" : "#000"}
                        fontSize="10"
                      >
                        Deleting
                      </text>
                    </>
                  );
                })()}
              </g>
            )}
            {(() => {
              const rectWidth = 200;
              const rectHeight = 100;
              const barWidth = 4;
              const barHeight = 20;

              return (
                <>
                  <rect
                    x={size / 2 - rectWidth / 2}
                    y={size / 2 - rectHeight / 2}
                    width={rectWidth}
                    height={rectHeight}
                    fill={isDarkMode ? "#222" : "#222223"}
                    stroke={isDarkMode ? "#444" : "transparent"}
                    strokeWidth="1"
                    rx="10"
                    ry="10"
                  />

                  <text
                    x={size / 2}
                    y={size / 2 - rectHeight / 2 + 20}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fff"
                    fontSize="16"
                  >
                    {hoveredTask.task}
                  </text>

                  <rect
                    x={size / 2 - rectWidth / 2 + 10}
                    y={size / 2 + 5}
                    width={barWidth}
                    height={barHeight}
                    fill={hoveredTask.color}
                    rx={barWidth / 2}
                    ry={barWidth / 2}
                  />

                  <text
                    x={size / 2 - rectWidth / 2 + 20}
                    y={size / 2 + 25}
                    textAnchor="start"
                    dominantBaseline="middle"
                    fill="#ccc"
                    fontSize="14"
                  >
                    {formatTaskTime(hoveredTask.startTime)}
                  </text>

                  <text
                    x={size / 2 - rectWidth / 2 + 20}
                    y={size / 2 + 5}
                    textAnchor="start"
                    dominantBaseline="middle"
                    fill="#ccc"
                    fontSize="10"
                  >
                    Start Time
                  </text>

                  <rect
                    x={size / 2 + rectWidth / 2 - 10 - barWidth}
                    y={size / 2 + 5}
                    width={barWidth}
                    height={barHeight}
                    fill={hoveredTask.color}
                    rx={barWidth / 2}
                    ry={barWidth / 2}
                  />

                  <text
                    x={size / 2 + rectWidth / 2 - 20}
                    y={size / 2 + 25}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill="#ccc"
                    fontSize="14"
                  >
                    {formatTaskTime(hoveredTask.endTime)}
                  </text>

                  <text
                    x={size / 2 + rectWidth / 2 - 20}
                    y={size / 2 + 5}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill="#ccc"
                    fontSize="10"
                  >
                    End Time
                  </text>
                </>
              );
            })()}
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
};

export default Clock;
