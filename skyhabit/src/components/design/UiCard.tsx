"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function UiCard({
  children,
  className,
  padding = "md",
  hover,
}: {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
}) {
  const pad = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-5",
  }[padding];

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "ui-card",
        pad,
        hover && "transition-shadow hover:shadow-md",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
