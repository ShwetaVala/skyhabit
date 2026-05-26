import { HabitItem, TaskItem } from "@/lib/api-client";

export function formatTime12(time?: string) {
  if (!time) return "—";
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

export function timeToMinutes(time?: string): number {
  if (!time) return 24 * 60;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function getDurationMinutes(habit: HabitItem): number {
  const match = habit.notes?.match(/duration:(\d+)/i);
  if (match) return parseInt(match[1], 10);
  if (habit.priority === "high") return 45;
  if (habit.priority === "low") return 20;
  return 30;
}

export function getDurationLabel(habit: HabitItem): string {
  const mins = getDurationMinutes(habit);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins} min`;
}

export function getEndTimeLabel(start?: string, durationMin = 30): string | null {
  if (!start) return null;
  const [h, m] = start.split(":").map(Number);
  const total = h * 60 + m + durationMin;
  const eh = Math.floor(total / 60) % 24;
  const em = total % 60;
  return formatTime12(`${String(eh).padStart(2, "0")}:${String(em).padStart(2, "0")}`);
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function sortHabitsByTime(habits: HabitItem[]): HabitItem[] {
  return [...habits].sort((a, b) => {
    const ta = timeToMinutes(a.scheduledTime);
    const tb = timeToMinutes(b.scheduledTime);
    if (ta !== tb) return ta - tb;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

/** Apply staggered times after drag-reorder so visual order persists. */
export function applyReorderTimes(
  reordered: HabitItem[],
  stepMinutes = 30
): { id: string; order: number; scheduledTime: string }[] {
  if (reordered.length === 0) return [];
  const base = timeToMinutes(reordered[0].scheduledTime);
  return reordered.map((h, i) => ({
    id: h.id,
    order: i,
    scheduledTime: minutesToTime(base + i * stepMinutes),
  }));
}

export const CATEGORY_STYLES: Record<string, { icon: string; chip: string }> = {
  Personal: { icon: "bg-violet-100 text-violet-600", chip: "text-violet-600 bg-violet-50" },
  "Health & Fitness": { icon: "bg-emerald-100 text-emerald-600", chip: "text-emerald-600 bg-emerald-50" },
  "Study & Learning": { icon: "bg-sky-100 text-sky-600", chip: "text-sky-600 bg-sky-50" },
  "Work & Career": { icon: "bg-blue-100 text-blue-600", chip: "text-blue-600 bg-blue-50" },
  "Wellness & Mindfulness": { icon: "bg-purple-100 text-purple-600", chip: "text-purple-600 bg-purple-50" },
  "Daily Routine": { icon: "bg-amber-100 text-amber-600", chip: "text-amber-600 bg-amber-50" },
};

export function categoryStyle(category: string) {
  return (
    CATEGORY_STYLES[category] ?? {
      icon: "bg-primary-container text-primary",
      chip: "text-primary bg-primary-container/50",
    }
  );
}

/** Planner tasks store schedule time in dueDate as HH:mm */
export function getTaskScheduledTime(task: TaskItem): string | undefined {
  if (!task.dueDate) return undefined;
  // Date-only values (e.g. 2026-05-26) are not schedule times
  if (/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) return undefined;
  if (/^\d{2}:\d{2}$/.test(task.dueDate)) return task.dueDate;
  const iso = task.dueDate.match(/T(\d{2}):(\d{2})/);
  if (iso) return `${iso[1]}:${iso[2]}`;
  const loose = task.dueDate.match(/(\d{1,2}):(\d{2})/);
  if (loose) {
    const h = parseInt(loose[1], 10);
    return `${String(h).padStart(2, "0")}:${loose[2]}`;
  }
  return undefined;
}

export function getTaskDurationMinutes(task: TaskItem): number {
  const match = task.notes?.match(/duration:(\d+)/i);
  if (match) return parseInt(match[1], 10);
  if (task.priority === "high") return 45;
  if (task.priority === "low") return 20;
  return 30;
}

export function getTaskDurationLabel(task: TaskItem): string {
  const mins = getTaskDurationMinutes(task);
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins} min`;
}

export function sortTasksByTime(tasks: TaskItem[]): TaskItem[] {
  return [...tasks].sort((a, b) => {
    const ta = timeToMinutes(getTaskScheduledTime(a));
    const tb = timeToMinutes(getTaskScheduledTime(b));
    if (ta !== tb) return ta - tb;
    return (a.order ?? 0) - (b.order ?? 0);
  });
}

export function applyTaskReorderTimes(
  reordered: TaskItem[],
  stepMinutes = 30
): { id: string; order: number; dueDate: string }[] {
  if (reordered.length === 0) return [];
  const first = getTaskScheduledTime(reordered[0]) ?? "09:00";
  const base = timeToMinutes(first);
  return reordered.map((t, i) => ({
    id: t.id,
    order: i,
    dueDate: minutesToTime(base + i * stepMinutes),
  }));
}

export function nextDefaultTaskTime(tasks: TaskItem[], startHour = 9): string {
  const scheduled = sortTasksByTime(tasks).filter((t) => getTaskScheduledTime(t));
  if (scheduled.length === 0) return minutesToTime(startHour * 60);
  const last = getTaskScheduledTime(scheduled[scheduled.length - 1])!;
  return minutesToTime(timeToMinutes(last) + 30);
}
