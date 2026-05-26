import { format, startOfDay, subDays, eachDayOfInterval } from "date-fns";

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function todayKey(timezone = "UTC"): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getWeekDates(): string[] {
  const end = startOfDay(new Date());
  const start = subDays(end, 6);
  return eachDayOfInterval({ start, end }).map((d) =>
    format(d, "yyyy-MM-dd")
  );
}

export function calcStreak(dates: string[]): number {
  if (dates.length === 0) return 0;

  const sorted = [...new Set(dates)].sort().reverse();
  const today = todayKey();
  let streak = 0;
  let checkDate = today;

  for (const date of sorted) {
    if (date === checkDate) {
      streak++;
      checkDate = format(subDays(new Date(checkDate), 1), "yyyy-MM-dd");
    } else if (streak === 0 && date === format(subDays(new Date(), 1), "yyyy-MM-dd")) {
      checkDate = date;
      streak++;
      checkDate = format(subDays(new Date(checkDate), 1), "yyyy-MM-dd");
    } else {
      break;
    }
  }

  return streak;
}

export function completionPercent(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export const DAILY_QUOTES = [
  "Discipline is choosing between what you want now and what you want most.",
  "Small daily improvements lead to stunning long-term results.",
  "The secret of your future is hidden in your daily routine.",
  "Peace comes from within. Do not seek it without.",
  "Consistency is the bridge between goals and accomplishment.",
];

export function randomQuote(): string {
  return DAILY_QUOTES[Math.floor(Math.random() * DAILY_QUOTES.length)];
}

export function progressRingOffset(percent: number, radius = 40): number {
  const circumference = 2 * Math.PI * radius;
  return circumference - (percent / 100) * circumference;
}
