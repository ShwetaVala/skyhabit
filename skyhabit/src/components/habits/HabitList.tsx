"use client";

import { HabitItem } from "@/lib/api-client";
import { HabitCard } from "./HabitCard";

export function HabitList({
  habits,
  onToggle,
  onEdit,
  onDelete,
  label = "Habits",
}: {
  habits: HabitItem[];
  onToggle: (id: string) => void;
  onEdit?: (habit: HabitItem) => void;
  onDelete?: (habit: HabitItem) => void;
  label?: string;
}) {
  return (
    <section aria-label={label}>
      <ul className="m-0 list-none space-y-2 p-0">
        {habits.map((habit) => (
          <li key={habit.id} className="m-0 p-0">
            <HabitCard
              habit={habit}
              onToggle={() => onToggle(habit.id)}
              onEdit={onEdit ? () => onEdit(habit) : undefined}
              onDelete={onDelete ? () => onDelete(habit) : undefined}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
