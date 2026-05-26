export const HABIT_MODULES = [
  "general",
  "wellness",
  "study",
  "work",
  "fitness",
  "custom",
] as const;

export type HabitModule = (typeof HABIT_MODULES)[number];

export const LEGACY_WELLNESS_MODULES = ["spiritual", "wellness"] as const;

export const TASK_MODULES = ["planner", "study", "work", "fitness", "custom"] as const;

export const REPEAT_TYPES = ["daily", "weekly", "monthly", "none"] as const;

export const PRIORITIES = ["low", "medium", "high"] as const;

export function isWellnessModule(module: string): boolean {
  return (LEGACY_WELLNESS_MODULES as readonly string[]).includes(module);
}
