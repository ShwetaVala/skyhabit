"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Reorder } from "framer-motion";
import { HabitItem } from "@/lib/api-client";
import { ScheduleTimelineItem } from "./ScheduleTimelineItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { sortHabitsByTime, timeToMinutes } from "@/lib/schedule-utils";
import { cn } from "@/lib/utils";

function getNowMinutes() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

export function DayTimeline({
  habits,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onAdd,
  compact = false,
  dense,
  maxHeight = 420,
  className,
}: {
  habits: HabitItem[];
  onToggle: (id: string) => void;
  onEdit?: (habit: HabitItem) => void;
  onDelete?: (habit: HabitItem) => void;
  onReorder?: (habits: HabitItem[]) => void;
  onAdd?: () => void;
  /** @deprecated use compact */
  dense?: boolean;
  compact?: boolean;
  maxHeight?: number;
  className?: string;
}) {
  const isCompact = compact ?? dense ?? false;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<HabitItem[]>([]);

  const { scheduled, anytime } = useMemo(() => {
    const sorted = sortHabitsByTime(habits);
    return {
      scheduled: sorted.filter((h) => h.scheduledTime),
      anytime: sorted.filter((h) => !h.scheduledTime),
    };
  }, [habits]);

  useEffect(() => {
    setItems(scheduled);
  }, [scheduled]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || scheduled.length === 0) return;

    const now = getNowMinutes();
    let targetIndex = scheduled.findIndex((h, i) => {
      const next = scheduled[i + 1];
      const start = timeToMinutes(h.scheduledTime);
      const end = next ? timeToMinutes(next.scheduledTime) : start + 60;
      return now >= start && now < end;
    });
    if (targetIndex < 0) {
      targetIndex = scheduled.findIndex(
        (h) => timeToMinutes(h.scheduledTime) >= now
      );
    }
    if (targetIndex < 0) targetIndex = scheduled.length - 1;

    const row = el.querySelector(`[data-timeline-index="${targetIndex}"]`);
    if (row) {
      row.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [scheduled.length]);

  const nowMinutes = getNowMinutes();
  const showNowLine =
    scheduled.length > 0 &&
    nowMinutes >= timeToMinutes(scheduled[0]?.scheduledTime) &&
    nowMinutes <= timeToMinutes(scheduled[scheduled.length - 1]?.scheduledTime) + 120;

  if (habits.length === 0) {
    return (
      <EmptyState
        icon="timeline"
        title="No schedule yet"
        description="Add habits with times to build your day timeline."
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
            No timed habits. Set a time when editing a habit.
          </p>
        ) : (
          <Reorder.Group
            axis="y"
            values={items}
            onReorder={(next) => {
              setItems(next);
              onReorder?.(next);
            }}
            className="relative m-0 list-none p-0"
            as="ul"
          >
            {showNowLine && (
              <div
                className="pointer-events-none absolute left-[4.25rem] right-12 z-20 flex items-center sm:left-[4.75rem]"
                style={{
                  top: `${Math.min(
                    95,
                    Math.max(
                      8,
                      ((nowMinutes - timeToMinutes(scheduled[0].scheduledTime)) /
                        Math.max(
                          1,
                          timeToMinutes(scheduled[scheduled.length - 1].scheduledTime) -
                            timeToMinutes(scheduled[0].scheduledTime)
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

            {items.map((habit, index) => (
              <Reorder.Item
                key={habit.id}
                value={habit}
                data-timeline-index={index}
                as="li"
                className="mb-2 list-none last:mb-0"
                dragListener={!!onReorder}
                whileDrag={{ scale: 1.01, boxShadow: "0 8px 24px rgba(11,142,196,0.12)" }}
              >
                <ScheduleTimelineItem
                  habit={habit}
                  index={index}
                  isLast={index === items.length - 1 && anytime.length === 0}
                  compact={isCompact}
                  onToggle={() => onToggle(habit.id)}
                  onEdit={onEdit ? () => onEdit(habit) : undefined}
                  onDelete={onDelete ? () => onDelete(habit) : undefined}
                  dragHandle={
                    onReorder ? (
                      <button
                        type="button"
                        className="mt-1 cursor-grab touch-none text-on-surface-variant/50 active:cursor-grabbing"
                        aria-label="Drag to reorder"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <Icon name="more_vert" size={14} className="rotate-90" />
                      </button>
                    ) : undefined
                  }
                />
              </Reorder.Item>
            ))}
          </Reorder.Group>
        )}

        {anytime.length > 0 && (
          <div className="mt-4 border-t border-outline-variant/40 pt-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
              Anytime
            </p>
            <div className="space-y-1" role="list">
              {anytime.map((habit, index) => (
                <ScheduleTimelineItem
                  key={habit.id}
                  habit={habit}
                  timeLabel="Anytime"
                  index={index}
                  isLast={index === anytime.length - 1}
                  compact={isCompact}
                  onToggle={() => onToggle(habit.id)}
                  onEdit={onEdit ? () => onEdit(habit) : undefined}
                  onDelete={onDelete ? () => onDelete(habit) : undefined}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
