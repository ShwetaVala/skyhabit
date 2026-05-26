"use client";

import { useEffect, useMemo, useRef } from "react";
import { Reorder } from "framer-motion";
import { TaskItem } from "@/lib/api-client";
import { ScheduleTaskTimelineItem } from "./ScheduleTaskTimelineItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import {
  getTaskScheduledTime,
  sortTasksByTime,
  timeToMinutes,
} from "@/lib/schedule-utils";
import { cn } from "@/lib/utils";

function getNowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

function normalizeTasks(tasks: TaskItem[]): TaskItem[] {
  return (tasks ?? []).filter(
    (t): t is TaskItem =>
      Boolean(t && typeof t.id === "string" && t.id.length > 0 && t.title)
  );
}

export function TaskDayTimeline({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onAdd,
  compact = false,
  maxHeight = 420,
  className,
}: {
  tasks: TaskItem[];
  onToggle: (id: string, completed: boolean) => void;
  onEdit?: (task: TaskItem) => void;
  onDelete?: (task: TaskItem) => void;
  onReorder?: (tasks: TaskItem[]) => void;
  onAdd?: () => void;
  compact?: boolean;
  maxHeight?: number;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const safeTasks = useMemo(() => normalizeTasks(tasks), [tasks]);

  const { scheduled, anytime } = useMemo(() => {
    const sorted = sortTasksByTime(safeTasks);
    return {
      scheduled: sorted.filter((t) => getTaskScheduledTime(t)),
      anytime: sorted.filter((t) => !getTaskScheduledTime(t)),
    };
  }, [safeTasks]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || scheduled.length === 0) return;

    const now = getNowMinutes();
    let targetIndex = scheduled.findIndex((t, i) => {
      const next = scheduled[i + 1];
      const start = timeToMinutes(getTaskScheduledTime(t));
      const end = next
        ? timeToMinutes(getTaskScheduledTime(next))
        : start + 60;
      return now >= start && now < end;
    });
    if (targetIndex < 0) {
      targetIndex = scheduled.findIndex(
        (t) => timeToMinutes(getTaskScheduledTime(t)) >= now
      );
    }
    if (targetIndex < 0) targetIndex = scheduled.length - 1;

    const row = el.querySelector(`[data-task-timeline-index="${targetIndex}"]`);
    if (row) {
      row.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [scheduled]);

  const nowMinutes = getNowMinutes();
  const firstTime = scheduled[0] ? getTaskScheduledTime(scheduled[0]) : undefined;
  const lastTime = scheduled[scheduled.length - 1]
    ? getTaskScheduledTime(scheduled[scheduled.length - 1])
    : undefined;
  const showNowLine =
    scheduled.length > 0 &&
    firstTime &&
    lastTime &&
    nowMinutes >= timeToMinutes(firstTime) &&
    nowMinutes <= timeToMinutes(lastTime) + 120;

  if (safeTasks.length === 0) {
    return (
      <EmptyState
        icon="timeline"
        title="No tasks scheduled"
        description="Add tasks with times to build your day timeline."
      />
    );
  }

  return (
    <div className={cn("relative", className)}>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <Icon name="add" size={16} />
          Add to schedule
        </button>
      )}

      <div
        ref={scrollRef}
        className="timeline-scroll pr-1"
        style={{ maxHeight }}
      >
        {scheduled.length === 0 ? (
          <p className="py-6 text-center text-sm text-on-surface-variant">
            No timed tasks. Set a time when adding or editing a task.
          </p>
        ) : onReorder ? (
          <Reorder.Group
            axis="y"
            values={scheduled}
            onReorder={onReorder}
            className="relative m-0 list-none p-0"
            as="ul"
          >
            {showNowLine && firstTime && lastTime && (
              <div
                className="pointer-events-none absolute left-[4.25rem] right-12 z-20 flex items-center sm:left-[4.75rem]"
                style={{
                  top: `${Math.min(
                    95,
                    Math.max(
                      8,
                      ((nowMinutes - timeToMinutes(firstTime)) /
                        Math.max(
                          1,
                          timeToMinutes(lastTime) - timeToMinutes(firstTime)
                        )) *
                        100
                    )
                  )}%`,
                }}
              >
                <span className="rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white">
                  Now
                </span>
                <div className="ml-1 h-px flex-1 bg-primary/60" />
              </div>
            )}

            {scheduled.map((task, index) => (
              <Reorder.Item
                key={task.id}
                value={task}
                data-task-timeline-index={index}
                as="li"
                className="mb-2 list-none last:mb-0"
              >
                <ScheduleTaskTimelineItem
                  task={task}
                  index={index}
                  isLast={index === scheduled.length - 1 && anytime.length === 0}
                  compact={compact}
                  onToggle={() => onToggle(task.id, !task.completed)}
                  onEdit={onEdit ? () => onEdit(task) : undefined}
                  onDelete={onDelete ? () => onDelete(task) : undefined}
                  dragHandle={
                    <button
                      type="button"
                      className="mt-1 cursor-grab touch-none text-on-surface-variant/50 active:cursor-grabbing"
                      aria-label="Drag to reorder"
                    >
                      <Icon name="more_vert" size={14} className="rotate-90" />
                    </button>
                  }
                />
              </Reorder.Item>
            ))}
          </Reorder.Group>
        ) : (
          <ul className="relative m-0 list-none p-0">
            {scheduled.map((task, index) => (
              <li key={task.id} className="mb-2 last:mb-0">
                <ScheduleTaskTimelineItem
                  task={task}
                  index={index}
                  isLast={index === scheduled.length - 1 && anytime.length === 0}
                  compact={compact}
                  onToggle={() => onToggle(task.id, !task.completed)}
                  onEdit={onEdit ? () => onEdit(task) : undefined}
                  onDelete={onDelete ? () => onDelete(task) : undefined}
                />
              </li>
            ))}
          </ul>
        )}

        {anytime.length > 0 && (
          <div
            className={cn(
              "border-t border-outline-variant/40 pt-4",
              scheduled.length > 0 && "mt-4"
            )}
          >
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
              Anytime
            </p>
            <div className="space-y-1" role="list">
              {anytime.map((task, index) => (
                <ScheduleTaskTimelineItem
                  key={task.id}
                  task={task}
                  timeLabel="Anytime"
                  index={index}
                  isLast={index === anytime.length - 1}
                  compact={compact}
                  onToggle={() => onToggle(task.id, !task.completed)}
                  onEdit={onEdit ? () => onEdit(task) : undefined}
                  onDelete={onDelete ? () => onDelete(task) : undefined}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
