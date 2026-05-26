"use client";

import { useEffect, useState } from "react";
import { format, addDays, subDays } from "date-fns";
import toast from "react-hot-toast";
import { useAppStore } from "@/store/useAppStore";
import { useCategories } from "@/hooks/useCategories";
import { PageContainer } from "@/components/layout/PageContainer";
import { UiCard } from "@/components/design/UiCard";
import { StatCard } from "@/components/ui/StatCard";
import { TaskDayTimeline } from "@/components/tasks/TaskDayTimeline";
import { TaskList } from "@/components/tasks/TaskList";
import { EmptyState } from "@/components/ui/EmptyState";
import { Fab } from "@/components/ui/Fab";
import { Modal } from "@/components/ui/Modal";
import { CategorySelect } from "@/components/forms/CategorySelect";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Icon } from "@/components/ui/Icon";
import { TaskItem } from "@/lib/api-client";
import {
  applyTaskReorderTimes,
  getTaskScheduledTime,
  nextDefaultTaskTime,
} from "@/lib/schedule-utils";
import { completionPercent } from "@/lib/utils";
import { PRIORITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function PlannerPage() {
  const {
    tasks,
    fetchTasks,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
  } = useAppStore();
  const { categories, loading: catLoading } = useCategories("task");
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("medium");
  const [scheduledTime, setScheduledTime] = useState("09:00");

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

  const dayTasks = tasks.filter((t) => t?.id && t.date === selectedDate);
  const completed = dayTasks.filter((t) => t.completed).length;
  const percent = completionPercent(completed, dayTasks.length);

  function openCreate() {
    setEditing(null);
    setTitle("");
    setPriority("medium");
    setScheduledTime(nextDefaultTaskTime(dayTasks));
    setModalOpen(true);
  }

  function openEdit(task: TaskItem) {
    setEditing(task);
    setTitle(task.title);
    setCategory(task.category);
    setPriority(task.priority);
    setScheduledTime(getTaskScheduledTime(task) ?? "09:00");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
  }

  async function handleSave() {
    if (!title.trim() || !category.trim()) {
      toast.error("Title and category are required");
      return;
    }
    const payload = {
      title: title.trim(),
      category: category.trim(),
      priority,
      dueDate: scheduledTime || undefined,
      date: selectedDate,
      module: "planner",
    };
    try {
      if (editing) {
        await updateTask(editing.id, payload);
        toast.success("Task updated");
      } else {
        await addTask(payload);
        toast.success("Task added!");
      }
      closeModal();
    } catch {
      toast.error(editing ? "Failed to update" : "Failed to add task");
    }
  }

  async function handleDelete(task: TaskItem) {
    if (!confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  }

  async function handleReorder(reordered: TaskItem[]) {
    try {
      await Promise.all(
        applyTaskReorderTimes(reordered).map((patch) =>
          updateTask(patch.id, { order: patch.order, dueDate: patch.dueDate })
        )
      );
      await fetchTasks(selectedDate);
    } catch {
      toast.error("Could not reorder");
      await fetchTasks(selectedDate);
    }
  }

  return (
    <>
      <PageContainer>
        <div>
          <h2 className="text-display">Planner</h2>
          <p className="text-subtitle">Schedule your week with clarity</p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {weekDays.map((date) => {
            const d = new Date(date + "T12:00:00");
            const active = date === selectedDate;
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "flex shrink-0 flex-col items-center rounded-xl px-3 py-2 transition-all",
                  active
                    ? "sky-gradient-bg text-white shadow-sm"
                    : "ui-card !p-2"
                )}
              >
                <span className="text-[9px] font-bold uppercase opacity-90">
                  {format(d, "EEE")}
                </span>
                <span className="text-base font-bold">{format(d, "d")}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Completed"
            value={completed}
            sub="tasks today"
            icon="task_alt"
          />
          <StatCard
            label="Progress"
            value={`${percent}%`}
            sub="daily completion"
            icon="insights"
          />
          <StatCard
            label="Remaining"
            value={dayTasks.length - completed}
            sub="to finish"
            icon="schedule"
          />
        </div>

        <div className="page-two-col">
          <UiCard padding="md">
            <h3 className="section-title mb-3">Day timeline</h3>
            {loading ? (
              <LoadingSkeleton rows={4} />
            ) : (
              <TaskDayTimeline
                tasks={dayTasks}
                onToggle={toggleTask}
                onEdit={openEdit}
                onDelete={handleDelete}
                onReorder={handleReorder}
                onAdd={openCreate}
                maxHeight={480}
              />
            )}
          </UiCard>

          <UiCard padding="md">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="section-title">Tasks</h3>
              <button
                type="button"
                onClick={openCreate}
                className="text-xs font-semibold text-primary"
              >
                + Add
              </button>
            </div>
            {loading ? (
              <LoadingSkeleton rows={3} />
            ) : dayTasks.length === 0 ? (
              <EmptyState
                icon="task_alt"
                title="No tasks"
                description="Add tasks for this day."
              />
            ) : (
              <div className="timeline-scroll max-h-[480px] pr-1">
                <TaskList
                  tasks={dayTasks}
                  onToggle={toggleTask}
                  label={`Tasks for ${selectedDate}`}
                />
              </div>
            )}
          </UiCard>
        </div>

        <UiCard className="!flex items-start gap-3 !p-3">
          <Icon name="lightbulb" size={18} className="shrink-0 text-primary" />
          <p className="text-xs leading-relaxed text-on-surface-variant">
            Set a time on each task to place it on the timeline. Drag rows to
            reorder — times update automatically.
          </p>
        </UiCard>
      </PageContainer>

      <Fab onClick={openCreate} label="Add task" />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit task" : "New task"}
      >
        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="input-field"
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
              allowCustom={false}
            />
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-on-surface-variant">
              Scheduled time
            </label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="input-field"
            />
          </div>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="input-field"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p} priority
              </option>
            ))}
          </select>
          <button type="button" onClick={handleSave} className="btn-primary w-full">
            {editing ? "Save changes" : "Add task"}
          </button>
        </div>
      </Modal>
    </>
  );
}
