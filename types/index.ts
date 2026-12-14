export type Task = {
  id: string;
  task: string;
  startTime: Date;
  endTime: Date;
  color: string;
}

// A start and end picked on the clock or in the add-task panel, as "HH:MM".
export type TimeSlot = {
  startTime: string;
  endTime: string;
}

export type ClockProps = {
  tasks: Task[];
  size: number;
  onDeleteTask : (task: Task) => void;
}