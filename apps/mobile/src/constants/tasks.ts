import { TaskStatus, TaskPriority, RecurrencePattern, DueDateShortcut } from "@/api/tasks";

export const TASK_STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

export const TASK_PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export const QUICK_DATES: { value: DueDateShortcut; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "nextWeek", label: "Next Week" },
];

export const RECURRENCE_OPTIONS: { value: RecurrencePattern; label: string }[] = [
  { value: "NONE", label: "None" },
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "MONTHLY", label: "Monthly" },
];

export const PREDEFINED_CATEGORY_COLORS = [
  "#2F6E5B",
  "#C9734F",
  "#D29A2E",
  "#3FA26A",
  "#EF4444",
  "#8B5CF6",
];
