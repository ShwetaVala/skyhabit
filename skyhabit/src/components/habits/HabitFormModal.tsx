"use client";

import { Modal } from "@/components/ui/Modal";
import { CategorySelect } from "@/components/forms/CategorySelect";
import { CategoryItem, HabitItem } from "@/lib/api-client";
import { HABIT_MODULES, PRIORITIES } from "@/lib/constants";

export type HabitFormValues = {
  title: string;
  category: string;
  scheduledTime: string;
  module: string;
  priority: string;
  reminderEnabled: boolean;
};

export function HabitFormModal({
  open,
  onClose,
  title,
  values,
  onChange,
  categories,
  catLoading,
  onSubmit,
  submitLabel,
  showScheduledTime = false,
  showModule = true,
  showReminder = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  values: HabitFormValues;
  onChange: (values: HabitFormValues) => void;
  categories: CategoryItem[];
  catLoading: boolean;
  onSubmit: () => void;
  submitLabel: string;
  /** Only for day-timeline scheduling — not regular habits */
  showScheduledTime?: boolean;
  showModule?: boolean;
  showReminder?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-3">
        <input
          value={values.title}
          onChange={(e) => onChange({ ...values, title: e.target.value })}
          placeholder="Habit name"
          className="input-field"
          maxLength={120}
        />
        {!catLoading && (
          <CategorySelect
            categories={
              categories.length ? categories : [{ id: "0", name: "Personal" }]
            }
            value={values.category}
            onChange={(category) => onChange({ ...values, category })}
            allowCustom={false}
          />
        )}
        {showScheduledTime && (
          <label className="block text-sm">
            <span className="font-medium">Day timeline time</span>
            <p className="mb-1 text-[11px] text-on-surface-variant">
              Only used on the day schedule — habits themselves don&apos;t need a
              time.
            </p>
            <input
              type="time"
              value={values.scheduledTime || "09:00"}
              onChange={(e) =>
                onChange({ ...values, scheduledTime: e.target.value })
              }
              className="input-field mt-1"
            />
          </label>
        )}
        {showModule && (
          <select
            value={values.module}
            onChange={(e) => onChange({ ...values, module: e.target.value })}
            className="input-field"
          >
            {HABIT_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        )}
        <select
          value={values.priority}
          onChange={(e) => onChange({ ...values, priority: e.target.value })}
          className="input-field"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p} priority
            </option>
          ))}
        </select>
        {showReminder && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.reminderEnabled}
              onChange={(e) =>
                onChange({ ...values, reminderEnabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-outline-variant"
            />
            Enable reminder
          </label>
        )}
        <button type="button" onClick={onSubmit} className="btn-primary w-full">
          {submitLabel}
        </button>
      </div>
    </Modal>
  );
}

export function habitToFormValues(habit?: HabitItem | null): HabitFormValues {
  return {
    title: habit?.title ?? "",
    category: habit?.category ?? "",
    scheduledTime: habit?.scheduledTime ?? "",
    module: habit?.module ?? "general",
    priority: habit?.priority ?? "medium",
    reminderEnabled: habit?.reminderEnabled ?? true,
  };
}
