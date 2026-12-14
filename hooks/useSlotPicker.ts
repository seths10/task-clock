import * as React from "react";
import { TimeSlot } from "@/types";
import { angleToMinutes, getAngleFromPoint } from "@/lib/clock-math";
import { TIME_STEP_MINUTES, fromMinutes } from "@/lib/task-time";

// Minutes since midnight.
export type SlotSelection = {
  start: number;
  end: number;
  mode: "dragging" | "picking-end";
};

type Options = {
  svgRef: React.RefObject<SVGSVGElement>;
  // Only presses on this element start a slot.
  hitAreaRef: React.RefObject<SVGElement>;
  center: number;
  onSelectSlot?: (slot: TimeSlot) => void;
};

// Pick a slot by dragging, or by clicking the start and then the end.
export function useSlotPicker({
  svgRef,
  hitAreaRef,
  center,
  onSelectSlot,
}: Options) {
  const [selection, setSelection] = React.useState<SlotSelection | null>(
    null
  );

  // Maps the pointer into SVG units, even when the clock is scaled.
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

    if (selection?.mode === "picking-end") {
      // Stops mousedown from moving focus off the panel's input.
      e.preventDefault();
      if (minutes !== selection.start) finish(selection.start, minutes);
      return;
    }

    if (e.target !== hitAreaRef.current) return;
    e.preventDefault();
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
    if (selection.end !== selection.start) {
      finish(selection.start, selection.end);
    } else {
      setSelection({ ...selection, mode: "picking-end" });
    }
  };

  const cancel = React.useCallback(() => setSelection(null), []);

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
