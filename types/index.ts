export type Task = {
  id: string;
  task: string;
  startTime: Date;
  endTime: Date;
  color: string;
}

// Times as "HH:MM".
export type TimeSlot = {
  startTime: string;
  endTime: string;
}

export type ClockProps = {
  tasks: Task[];
  size: number;
  onDeleteTask : (task: Task) => void;
  onSelectSlot?: (slot: TimeSlot) => void;
  previewSlot?: TimeSlot | null;
}