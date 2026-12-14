"use client";

import * as React from "react";
import { Button as MovingBorderButton } from "@/components/ui/moving-border";
import { toast as sonner } from "sonner";
import { AlarmClockPlus, Binary, Info, MoveUpRight } from "lucide-react";
import { AddTaskValues } from "@/schema/schema";
import { Task, TimeSlot } from "@/types";
import { generateRandomColor } from "@/lib/utils";
import { endsNextDay, formatTaskTime, toTaskTimes } from "@/lib/task-time";
import { Clock as ClockIcon } from "lucide-react";
import { TextEffect } from "@/components/ui/text-effect";
import Clock from "@/components/model/Clock";
import Navbar from "@/components/navbar/navbar";
import { AddTaskPanel } from "@/components/add-task/add-task-panel";

export default function HomeClient() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [isPanelOpen, setIsPanelOpen] = React.useState(false);
  // The slot being added: picked on the clock, then edited in the panel.
  const [draftSlot, setDraftSlot] = React.useState<TimeSlot | null>(null);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTasks = localStorage.getItem("tasks");
      if (storedTasks) {
        try {
          const parsedTasks = JSON.parse(storedTasks);
          const validatedTasks: Task[] = parsedTasks.map((task: any) => ({
            ...task,
            // Tasks saved before ids existed don't have one, so add it here.
            id: typeof task.id === "string" ? task.id : crypto.randomUUID(),
            startTime: new Date(task.startTime),
            endTime: new Date(task.endTime),
          }));

          setTasks(validatedTasks);
          localStorage.setItem("tasks", JSON.stringify(validatedTasks));
        } catch (error) {
          sonner.error("Failed to parse tasks from local storage");
        }
      }
    }
  }, []);

  const sortedTasks = [...tasks].sort(
    (a, b) => a.startTime.getTime() - b.startTime.getTime()
  );

  const onDeleteTask = (taskToDelete: Task) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskToDelete.id);
    setTasks(updatedTasks);
    localStorage.setItem("tasks", JSON.stringify(updatedTasks));
    sonner(`Deleted task: '${taskToDelete.task}'`, { duration: 5000 });
  };

  // Called by the clock when a slot has been picked on the dial.
  const onSelectSlot = (slot: TimeSlot) => {
    setDraftSlot(slot);
    setIsPanelOpen(true);
  };

  function onAddTask(data: AddTaskValues) {
    // Local-time dates for today; an end before the start (e.g. 22:00 to
    // 01:00) means the task crosses midnight and ends on the next day.
    const { startTime, endTime } = toTaskTimes(data.startTime, data.endTime);
    const nextDay = endsNextDay(data.startTime, data.endTime);

    const newTask: Task = {
      id: crypto.randomUUID(),
      task: data.task,
      startTime,
      endTime,
      color: data.color || generateRandomColor(),
    };

    setTasks([...tasks, newTask]);
    localStorage.setItem("tasks", JSON.stringify([...tasks, newTask]));

    sonner.message("Task Added", {
      description: `'${data.task}' scheduled from ${formatTaskTime(
        startTime
      )} to ${formatTaskTime(endTime)}${nextDay ? " (next day)" : ""}`,
      duration: 5000,
    });

    setIsPanelOpen(false);
  }

  return (
    // Below the xl breakpoint the page is one scrolling column (navbar, clock,
    // timeline, footer). From xl up, the timeline and footer sit beside the
    // clock, as on a laptop or desktop.
    <div className="absolute top-0 z-[-2] min-h-screen w-full xl:h-screen bg-[#e6e5e5] dark:bg-[#000000] dark:bg-[radial-gradient(#ffffff33_0.5px,#09090b_1px)] dark:bg-[size:30px_30px]">
      <Navbar />
      <div className="flex justify-center items-center w-full px-4 pt-24 xl:px-0 xl:pt-[5rem] xl:h-full">
        <Clock
          tasks={tasks}
          size={600}
          onDeleteTask={onDeleteTask}
          onSelectSlot={onSelectSlot}
          previewSlot={isPanelOpen ? draftSlot : null}
        />
      </div>

      <div className="fixed bottom-5 right-5 z-10 md:right-10 xl:absolute">
        <AddTaskPanel
          open={isPanelOpen}
          onOpenChange={setIsPanelOpen}
          initialTimes={draftSlot}
          onTimesChange={setDraftSlot}
          onAdd={onAddTask}
          trigger={
            <MovingBorderButton
              borderRadius="2rem"
              // Opened from the + button, so no slot is picked yet.
              onClick={() => setDraftSlot(null)}
              aria-label="Add task"
              className="flex z-[100] bg-white/10 hover:bg-white/20 dark:bg-transparent dark:text-white text-dark transition-colors duration-200"
            >
              <AlarmClockPlus size={20} />
            </MovingBorderButton>
          }
        />
      </div>

      <div className="mx-5 mt-6 max-w-sm xl:absolute xl:left-5 xl:top-1/2 xl:-translate-y-1/2 xl:w-60 xl:m-0">
        {tasks.length > 0 && (
          <h2 className="dark:text-[#ffffff80] text-dark mb-2 text-sm tracking-wide font-light">
            Timeline
          </h2>
        )}
        <div className="space-y-3 relative max-h-[300px] overflow-y-auto">
          {sortedTasks.map((task) => {
            const isTaskCompleted = new Date() > task.endTime;

            return (
              <div key={task.id} className="relative">
                <div className="flex items-start relative z-10">
                  <div className="flex flex-col items-center mr-2">
                    <div
                      className={`p-1 rounded-full  flex items-center justify-center}`}
                    >
                      <ClockIcon
                        size={14}
                        className="dark:text-[#fff] text-dark"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <p className="dark:text-white text-dark text-sm font-medium">
                        {formatTaskTime(task.startTime)}
                      </p>
                    </div>
                    <p className="dark:text-white/40 text-dark text-sm">
                      {task.task}
                    </p>
                  </div>
                </div>

                <div
                  className={`absolute left-[9px] top-1 bottom-0 w-[0.05rem] ${
                    isTaskCompleted
                      ? "bg-teal-00"
                      : "border-dashed border-[#ff5722]"
                  }`}
                ></div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 px-5 pt-8 pb-24 overflow-hidden xl:absolute xl:bottom-5 xl:left-5 xl:p-0">
        <Info size={20} className="dark:text-white text-dark" />
        <div className="flex flex-col gap-1">
          {/* Not flex: each word is its own span, and a flex row can't wrap
              them onto a second line on small screens. */}
          <TextEffect
            per="word"
            className="text-xs dark:text-white/80 text-dark"
            as="h3"
            preset="slide"
          >
            Click or drag on the clock to add a task. Press and hold a task
            to delete it.
          </TextEffect>
          <div className="flex gap-1 items-center text-xs">
            <TextEffect
              per="word"
              className="text-xs dark:text-white/80 text-dark flex items-center"
              as="h3"
              preset="slide"
            >
              Built with
            </TextEffect>
            <Binary className="inline-block h-5 w-5 text-[#31bdc6]" />
            <p className="flex gap-1 items-center text-xs dark:text-white/80 text-dark">
              <a
                className="underline"
                href="https://github.com/seths10"
                target="_blank"
                rel="noreferrer"
              >
                Seth Addo
              </a>
              <span>
                {
                  <MoveUpRight
                    size={14}
                    className="dark:text-white text-dark underline"
                  />
                }
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
