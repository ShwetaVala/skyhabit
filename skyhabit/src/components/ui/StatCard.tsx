"use client";

import { motion } from "framer-motion";
import { Icon } from "./Icon";
import { ProgressRing } from "./ProgressRing";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sub,
  icon,
  iconClassName,
  highlight,
  purple,
  trend,
  className,
  progressPercent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: string;
  iconClassName?: string;
  highlight?: boolean;
  purple?: boolean;
  trend?: string;
  className?: string;
  progressPercent?: number;
}) {
  if (highlight && progressPercent !== undefined) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "sky-gradient-bg flex min-h-[7.5rem] flex-col justify-between rounded-[var(--radius-xl)] p-4 text-white shadow-md",
          className
        )}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-white/85">
          {label}
        </p>
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <ProgressRing percent={progressPercent} size={72} strokeWidth={6} />
            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary-dark">
              {progressPercent}%
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold leading-tight">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-white/90">{sub}</p>}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "ui-card flex min-h-[7rem] flex-col justify-between p-4",
        purple && "purple-card-bg border-[#e0d4f5]",
        highlight && !progressPercent && "sky-gradient-bg border-0 text-white shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "text-label !normal-case !tracking-normal",
            (highlight || purple) && "text-on-surface-variant",
            highlight && !progressPercent && "text-white/85"
          )}
        >
          {label}
        </p>
        <Icon
          name={icon}
          size={20}
          className={cn(
            highlight && !progressPercent ? "text-white/90" : iconClassName ?? "text-primary",
            purple && "text-purple-accent"
          )}
        />
      </div>
      <div>
        <p
          className={cn(
            "text-2xl font-bold leading-tight tracking-tight",
            highlight && !progressPercent && "text-white"
          )}
        >
          {value}
        </p>
        {sub && (
          <p
            className={cn(
              "mt-0.5 text-xs",
              highlight && !progressPercent ? "text-white/85" : "text-on-surface-variant"
            )}
          >
            {sub}
          </p>
        )}
        {trend && (
          <p className="mt-1 text-xs font-semibold text-success">{trend}</p>
        )}
        {purple && progressPercent !== undefined && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/60">
            <div
              className="h-full rounded-full bg-purple-accent"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
