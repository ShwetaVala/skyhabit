"use client";

import { HabitItem } from "@/lib/api-client";
import { HabitCard } from "./HabitCard";

export function HabitList({
  habits,
  onToggle,
  label = "Habits",
}: {
  habits: HabitItem[];
  onToggle: (id: string) => void;
  label?: string;
}) {
  return (
    <section aria-label={label}>
      <ul className="m-0 list-none space-y-3 p-0">
        {habits.map((habit) => (
          <li key={habit.id} className="m-0 p-0">
            <HabitCard habit={habit} onToggle={() => onToggle(habit.id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
