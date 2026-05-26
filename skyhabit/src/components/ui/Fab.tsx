"use client";

import { motion } from "framer-motion";
import { Icon } from "./Icon";

export function Fab({
  onClick,
  label = "Add",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="fixed bottom-[calc(var(--nav-h)+0.35rem)] right-4 z-30 flex h-12 items-center gap-2 rounded-full sky-gradient-bg px-4 text-sm font-semibold text-white shadow-lg lg:bottom-6"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      aria-label={label}
    >
      <Icon name="add" size={20} className="text-white" />
      <span className="hidden sm:inline">{label}</span>
    </motion.button>
  );
}
