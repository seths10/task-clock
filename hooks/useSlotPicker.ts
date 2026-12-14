import * as React from "react";
import { TimeSlot } from "@/types";
import { angleToMinutes, getAngleFromPoint } from "@/lib/clock-math";
import { TIME_STEP_MINUTES, fromMinutes } from "@/lib/task-time";

// Start and end of the slot being picked, in minutes since midnight.
// "dragging": the pointer is down, the end follows it until it is released.
// "picking-end": the start was clicked, the end follows the pointer until the
// next click (or tap) sets it.
export type SlotSelection = {
  start: number;
  end: number;
  mode: "dragging" | "picking-end";
};

type Options = {
  svgRef: React.RefObject<SVGSVGElement>;
  // Only presses on this element (the clock face) start a new slot, so
  // pressing a task arc still starts the long-press delete instead.
  hitAreaRef: React.RefObject<SVGElement>;
  center: number;
  onSelectSlot?: (slot: TimeSlot) => void;
};

// Lets the user pick a time slot on the clock face, either by dragging from
// the start to the end, or by clicking the start and then the end.
export function useSlotPicker({
  svgRef,
  hitAreaRef,
  center,
  onSelectSlot,
}: Options) {
  const [selection, setSelection] = React.useState<SlotSelection | null>(
    null
  );

  // Turns a pointer position into minutes on the dial, snapped to the step.
  // getScreenCTM maps SVG units to screen pixels; its inverse maps the
  // pointer back into SVG units, so this still works when the clock is
  // scaled down on small screens.
  const toMinutes = (e: React.PointerEvent) => {
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return null;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      ctm.inverse()
    );
    const angle = getAngleFromPoint(point.x, point.y, center);
    return angleToMinutes(angle, TIME_STEP_MINUTES);
  };

  const finish = (start: number, end: number) => {
    setSelection(null);
    onSelectSlot?.({ startTime: fromMinutes(start), endTime: fromMinutes(end) });
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!onSelectSlot || e.button !== 0) return;
    const minutes = toMinutes(e);
    if (minutes === null) return;

    // Second click: set the end, unless it's the same as the start.
    if (selection?.mode === "picking-end") {
      // Stops the browser's own mousedown handling, which would move focus
      // to the page body just after the panel has focused its name input.
      e.preventDefault();
      if (minutes !== selection.start) finish(selection.start, minutes);
      return;
    }

    if (e.target !== hitAreaRef.current) return;
    e.preventDefault();
    // Keep getting move/up events even if the pointer leaves the clock.
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelection({ start: minutes, end: minutes, mode: "dragging" });
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!selection) return;
    const minutes = toMinutes(e);
    if (minutes !== null && minutes !== selection.end) {
      setSelection({ ...selection, end: minutes });
    }
  };

  const onPointerUp = () => {
    if (selection?.mode !== "dragging") return;
    // A drag that ended somewhere else picks the whole slot at once. A plain
    // click (or a drag back to the start) waits for a second click instead.
    if (selection.end !== selection.start) {
      finish(selection.start, selection.end);
    } else {
      setSelection({ ...selection, mode: "picking-end" });
    }
  };

  const cancel = React.useCallback(() => setSelection(null), []);

  // While picking, Escape or a press anywhere outside the clock cancels.
  React.useEffect(() => {
    if (!selection) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    const onOutsidePress = (e: PointerEvent) => {
      if (!svgRef.current?.contains(e.target as Node)) cancel();
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onOutsidePress);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onOutsidePress);
    };
  }, [selection, svgRef, cancel]);

  return {
    selection,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: cancel,
    },
  };
}
