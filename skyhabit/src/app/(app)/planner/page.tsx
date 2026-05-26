"use client";

import { useEffect, useState } from "react";
import { format, addDays, subDays } from "date-fns";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { TaskList } from "@/components/tasks/TaskList";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Fab } from "@/components/ui/Fab";
import { Modal } from "@/components/ui/Modal";
import { CategorySelect } from "@/components/forms/CategorySelect";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { completionPercent } from "@/lib/utils";
import { PRIORITIES } from "@/lib/constants";

export default function PlannerPage() {
  const { tasks, fetchTasks, toggleTask, addTask } = useAppStore();
  const { categories, loading: catLoading } = useCategories("task");
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("medium");

  const weekDays = Array.from({ length: 7 }, (_, i) =>
    format(addDays(subDays(new Date(), 3), i), "yyyy-MM-dd")
  );

  useEffect(() => {
    setLoading(true);
    fetchTasks(selectedDate).finally(() => setLoading(false));
  }, [fetchTasks, selectedDate]);

  useEffect(() => {
    if (categories.length && !category) {
      setCategory(categories[0].name);
    }
  }, [categories, category]);

  const completed = tasks.filter((t) => t.completed).length;
  const percent = completionPercent(completed, tasks.length);

  async function handleAdd() {
    if (!title.trim() || !category.trim()) {
      toast.error("Title and category are required");
      return;
    }
    try {
      await addTask({
        title: title.trim(),
        category: category.trim(),
        date: selectedDate,
        module: "planner",
        priority,
      });
      toast.success("Task added!");
      setModalOpen(false);
      setTitle("");
    } catch {
      toast.error("Failed to add task");
    }
  }

  return (
    <>
      <h2 className="mb-4 text-xl font-bold text-primary">Weekly planner</h2>

      <div
        className="mb-6 flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Select day"
      >
        {weekDays.map((date) => {
          const d = new Date(date + "T12:00:00");
          const active = date === selectedDate;
          return (
            <button
              key={date}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDate(date)}
              className={`flex shrink-0 flex-col items-center gap-1 rounded-2xl px-3 py-2 transition-colors ${
                active ? "bg-primary text-white" : "glass-card"
              }`}
            >
              <span className="text-[10px] font-bold uppercase">
                {format(d, "EEE")}
              </span>
              <span className="text-lg font-bold leading-none">{format(d, "d")}</span>
            </button>
          );
        })}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-primary">{completed}</p>
          <p className="text-xs text-on-surface-variant">Completed</p>
        </div>
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-4">
          <ProgressRing percent={percent} size={48} strokeWidth={4} />
          <p className="mt-1 text-xs text-on-surface-variant">{percent}% done</p>
        </div>
      </div>

      <h3 className="mb-3 font-bold text-primary">Daily tasks</h3>

      {loading ? (
        <LoadingSkeleton />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="task_alt"
          title="No tasks for this day"
          description="Add tasks for study, work, fitness, or any custom plan."
        />
      ) : (
        <TaskList
          tasks={tasks}
          onToggle={toggleTask}
          label={`Tasks for ${selectedDate}`}
        />
      )}

      <div className="glass-card mt-6 flex items-center gap-3 rounded-2xl p-4">
        <Icon name="lightbulb" className="shrink-0 text-primary" />
        <p className="text-sm leading-snug text-on-surface-variant">
          Link habits with your planner to track productivity in one place.
        </p>
      </div>

      <Fab onClick={() => setModalOpen(true)} label="ADD TASK" />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New task">
        <div className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
            maxLength={120}
          />
          {!catLoading && (
            <CategorySelect
              categories={
                categories.length
                  ? categories
                  : [{ id: "0", name: "Personal" }]
              }
              value={category}
              onChange={setCategory}
            />
          )}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-xl bg-surface-container-low px-4 py-3"
            aria-label="Priority"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} priority
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="w-full rounded-xl bg-primary py-3 font-semibold text-white"
          >
            Add task
          </button>
        </div>
      </Modal>
    </>
  );
}
