import { UserPreferences } from "@/models/User";

export type GeneratedHabit = {
  title: string;
  category: string;
  module: string;
  icon: string;
  scheduledTime: string;
  priority: "low" | "medium" | "high";
  reminderEnabled: boolean;
  order: number;
};

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const nh = Math.floor((total / 60) % 24);
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

export function generateHabitsFromPreferences(
  prefs: UserPreferences
): GeneratedHabit[] {
  const wake = prefs.wakeTime || "06:00";
  const sleep = prefs.sleepTime || "22:00";
  const habits: GeneratedHabit[] = [];
  let order = 0;

  const push = (h: Omit<GeneratedHabit, "order">) => {
    habits.push({ ...h, order: order++ });
  };

  push({
    title: "Wake up",
    category: "Daily Routine",
    module: "general",
    icon: "wb_twilight",
    scheduledTime: wake,
    priority: "high",
    reminderEnabled: true,
  });

  if (prefs.meditationGoals) {
    push({
      title: "Morning meditation",
      category: "Wellness & Mindfulness",
      module: "wellness",
      icon: "self_improvement",
      scheduledTime: addMinutes(wake, 30),
      priority: "medium",
      reminderEnabled: true,
    });
  }

  if (prefs.mealSchedule) {
    push({
      title: "Breakfast",
      category: "Health & Fitness",
      module: "fitness",
      icon: "breakfast_dining",
      scheduledTime: addMinutes(wake, 90),
      priority: "medium",
      reminderEnabled: true,
    });
  }

  if (prefs.studyGoals) {
    push({
      title: "Study session",
      category: "Study & Learning",
      module: "study",
      icon: "school",
      scheduledTime: addMinutes(wake, 150),
      priority: "high",
      reminderEnabled: true,
    });
  }

  push({
    title: "Drink water",
    category: "Health & Fitness",
    module: "fitness",
    icon: "water_drop",
    scheduledTime: addMinutes(wake, 180),
    priority: "low",
    reminderEnabled: false,
  });

  if (prefs.workSchedule) {
    push({
      title: "Work focus block",
      category: "Work & Career",
      module: "work",
      icon: "work",
      scheduledTime: "09:00",
      priority: "high",
      reminderEnabled: true,
    });
  }

  if (prefs.mealSchedule) {
    push({
      title: "Lunch",
      category: "Health & Fitness",
      module: "fitness",
      icon: "lunch_dining",
      scheduledTime: "13:00",
      priority: "medium",
      reminderEnabled: true,
    });
  }

  if (prefs.workoutGoals) {
    push({
      title: "Evening walk / workout",
      category: "Health & Fitness",
      module: "fitness",
      icon: "directions_run",
      scheduledTime: "18:00",
      priority: "medium",
      reminderEnabled: true,
    });
  }

  if (prefs.mealSchedule) {
    push({
      title: "Dinner",
      category: "Health & Fitness",
      module: "fitness",
      icon: "dinner_dining",
      scheduledTime: "20:00",
      priority: "medium",
      reminderEnabled: true,
    });
  }

  if (prefs.meditationGoals) {
    push({
      title: "Evening reflection",
      category: "Wellness & Mindfulness",
      module: "wellness",
      icon: "nightlight",
      scheduledTime: addMinutes(sleep, -30),
      priority: "low",
      reminderEnabled: false,
    });
  }

  push({
    title: "Wind down & sleep",
    category: "Daily Routine",
    module: "general",
    icon: "bedtime",
    scheduledTime: sleep,
    priority: "high",
    reminderEnabled: true,
  });

  return habits.sort((a, b) =>
    a.scheduledTime.localeCompare(b.scheduledTime)
  );
}
