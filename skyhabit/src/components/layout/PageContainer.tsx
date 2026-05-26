"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function PageContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn("page-container page-stack py-4 lg:py-5", className)}
    >
      {children}
    </motion.div>
  );
}
