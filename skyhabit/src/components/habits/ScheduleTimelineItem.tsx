"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { HabitItem } from "@/lib/api-client";
import { Icon } from "@/components/ui/Icon";
import {
  formatTime12,
  getDurationLabel,
  getEndTimeLabel,
  getDurationMinutes,
  categoryStyle,
} from "@/lib/schedule-utils";
import { cn } from "@/lib/utils";

export function ScheduleTimelineItem({
  habit,
  index,
  isLast,
  onToggle,
  onEdit,
  onDelete,
  compact,
  dragHandle,
  timeLabel: timeLabelOverride,
}: {
  habit: HabitItem;
  index: number;
  isLast: boolean;
  onToggle: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  compact?: boolean;
  dragHandle?: React.ReactNode;
  timeLabel?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const styles = categoryStyle(habit.category);
  const duration = getDurationLabel(habit);
  const endTime = getEndTimeLabel(habit.scheduledTime, getDurationMinutes(habit));
  const timeLabel = timeLabelOverride ?? formatTime12(habit.scheduledTime);

  return (
    <motion.div
      role="listitem"
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.28 }}
      className="relative grid grid-cols-[4.25rem_1.5rem_1fr_auto] items-start gap-x-2 sm:grid-cols-[4.75rem_1.75rem_1fr_auto] sm:gap-x-3"
    >
      {/* Time column */}
      <div className="pt-3 text-right">
        <p className="text-[11px] font-bold leading-tight text-primary tabular-nums">
          {timeLabel}
        </p>
        {endTime && !timeLabelOverride && (
          <p className="mt-0.5 text-[10px] text-on-surface-variant/70 tabular-nums">
            {endTime}
          </p>
        )}
      </div>

      {/* Timeline rail */}
      <div className="relative flex justify-center">
        {!isLast && (
          <div
            className="absolute top-4 bottom-0 w-px bg-gradient-to-b from-primary/40 via-primary/25 to-transparent"
            aria-hidden
          />
        )}
        <motion.div
          className={cn(
            "relative z-10 mt-3 h-2.5 w-2.5 rounded-full border-2 border-white shadow-sm",
            habit.completed ? "bg-primary" : "bg-primary-light"
          )}
          animate={habit.completed ? { scale: [1, 1.15, 1] } : { scale: 1 }}
          transition={{ duration: 0.35 }}
        />
      </div>

      {/* Task card */}
      <motion.div
        whileHover={{ y: -1 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        className={cn(
          "group min-w-0 rounded-xl border bg-white transition-shadow",
          compact ? "p-2.5" : "p-3",
          habit.completed
            ? "border-primary/25 bg-primary/[0.03] shadow-sm"
            : "border-outline-variant/60 shadow-sm hover:shadow-md",
          onEdit && "cursor-pointer"
        )}
        onClick={() => onEdit?.()}
        onKeyDown={(e) => {
          if (onEdit && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onEdit();
          }
        }}
        role={onEdit ? "button" : undefined}
        tabIndex={onEdit ? 0 : undefined}
      >
        <div className="flex items-start gap-2.5">
          {dragHandle}
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-lg",
              compact ? "h-9 w-9" : "h-10 w-10",
              styles.icon
            )}
          >
            <Icon name={habit.icon || "check_circle"} size={compact ? 18 : 20} />
          </div>
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "truncate font-semibold text-on-surface",
                compact ? "text-sm" : "text-[0.9375rem]",
                habit.completed && "text-on-surface-variant line-through"
              )}
            >
              {habit.title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-on-surface-variant">{duration}</span>
              <span className="text-on-surface-variant/40">·</span>
              <span
                className={cn(
                  "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                  styles.chip
                )}
              >
                {habit.category}
              </span>
              {habit.streak > 0 && (
                <>
                  <span className="text-on-surface-variant/40">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600">
                    <Icon name="local_fire_department" size={11} />
                    {habit.streak}d
                  </span>
                </>
              )}
            </div>
          </div>
          {(onEdit || onDelete) && (
            <div className="relative shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((o) => !o);
                }}
                className="icon-btn !h-7 !w-7"
                aria-label="Options"
              >
                <Icon name="more_vert" size={14} />
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-8 z-20 min-w-[7rem] overflow-hidden rounded-lg border border-outline-variant/50 bg-white py-1 shadow-lg"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onEdit && (
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-surface-container-low"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit();
                      }}
                    >
                      <Icon name="edit" size={14} className="text-primary" />
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-error hover:bg-error/5"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete();
                      }}
                    >
                      <Icon name="delete" size={14} />
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Completion toggle */}
      <div className="flex items-center pt-2.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-label={habit.completed ? "Mark incomplete" : "Mark complete"}
          className={cn(
            "flex items-center justify-center rounded-full border-2 transition-colors",
            compact ? "h-9 w-9" : "h-10 w-10",
            habit.completed
              ? "border-primary bg-primary text-white shadow-md shadow-primary/25"
              : "border-outline-variant bg-white hover:border-primary hover:bg-primary/5"
          )}
        >
          {habit.completed && (
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
            >
              <Icon name="check" size={18} className="text-white" />
            </motion.span>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
