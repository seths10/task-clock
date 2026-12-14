"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AddTaskFormSchema, AddTaskValues } from "@/schema/schema";
import { TimeSlot } from "@/types";
import {
  endsNextDay,
  formatDuration,
  getDurationMinutes,
  nextStepAfter,
  shiftTime,
} from "@/lib/task-time";
import { TimeStepper } from "./time-stepper";
import { ColorSwatches, randomTaskColor } from "./color-swatches";

type AddTaskPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // From the clock, or null to suggest the next quarter hour.
  initialTimes: TimeSlot | null;
  onTimesChange: (times: TimeSlot) => void;
  onAdd: (values: AddTaskValues) => void;
  trigger: React.ReactNode;
};

// Bottom sheet on phones, corner card on desktop.
export function AddTaskPanel({
  open,
  onOpenChange,
  trigger,
  ...formProps
}: AddTaskPanelProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <DialogPortal>
        <DialogOverlay className="bg-black/20" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/70 backdrop-blur-md p-5 shadow-lg text-black dark:text-white md:inset-x-auto md:bottom-5 md:right-10 md:w-[24rem] md:rounded-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=open]:slide-in-from-bottom-4 data-[state=closed]:slide-out-to-bottom-4"
        >
          <div className="mb-4 flex items-center justify-between">
            <DialogPrimitive.Title className="text-lg font-semibold">
              New task
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close"
              className="rounded-md p-1 text-black/60 dark:text-white/60 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X size={18} />
            </DialogPrimitive.Close>
          </div>
          {/* Mounted only while open, so each opening starts fresh. */}
          <AddTaskForm {...formProps} />
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}

function AddTaskForm({
  initialTimes,
  onTimesChange,
  onAdd,
}: Omit<AddTaskPanelProps, "open" | "onOpenChange" | "trigger">) {
  // Lazy init so the defaults don't change on re-render.
  const [defaultValues] = React.useState<AddTaskValues>(() => {
    const startTime = initialTimes?.startTime ?? nextStepAfter(new Date());
    return {
      task: "",
      startTime,
      endTime: initialTimes?.endTime ?? shiftTime(startTime, 60),
      color: randomTaskColor(),
    };
  });

  const form = useForm<AddTaskValues>({
    resolver: zodResolver(AddTaskFormSchema),
    defaultValues,
  });

  const [startTime, endTime] = form.watch(["startTime", "endTime"]);
  const duration = getDurationMinutes(startTime, endTime);
  const nextDay = endsNextDay(startTime, endTime);

  React.useEffect(() => {
    onTimesChange({ startTime, endTime });
  }, [startTime, endTime, onTimesChange]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onAdd)} className="space-y-4">
        <FormField
          control={form.control}
          name="task"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-black/80 dark:text-white/80">
                Task
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="What are you doing?"
                  autoFocus
                  className="bg-white/40 dark:bg-white/5 border-black/20 dark:border-white/20 placeholder:text-black/40 dark:placeholder:text-white/40"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-red-600 dark:text-red-300" />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <TimeStepper
                  id="start-time"
                  label="Start"
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage className="text-red-600 dark:text-red-300" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <TimeStepper
                  id="end-time"
                  label="End"
                  value={field.value}
                  onChange={field.onChange}
                />
                <FormMessage className="text-red-600 dark:text-red-300" />
              </FormItem>
            )}
          />
        </div>

        <p
          aria-live="polite"
          className="text-center text-sm text-black/70 dark:text-white/70"
        >
          {duration === 0
            ? "Start and end are the same"
            : `${formatDuration(duration)}${nextDay ? " · ends next day" : ""}`}
        </p>

        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <ColorSwatches
                value={field.value ?? ""}
                onChange={field.onChange}
              />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full dark:bg-white/20 bg-gray-200 border border-black/10 hover:bg-gray-300 dark:hover:bg-white/30 dark:text-white text-black transition-colors duration-200"
        >
          Add task
        </Button>
      </form>
    </Form>
  );
}
