"use client";

import { motion } from "framer-motion";
import { Icon } from "./Icon";

export function Fab({
  onClick,
  label = "Add",
  variant = "primary",
}: {
  onClick: () => void;
  label?: string;
  variant?: "primary" | "spiritual";
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`fixed bottom-24 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full px-6 py-3 font-bold text-white shadow-lg ${
        variant === "spiritual"
          ? "spiritual-gradient shadow-purple-300/30"
          : "bg-primary shadow-primary/30"
      }`}
    >
      <Icon name="add" className="text-white" />
      {label}
    </motion.button>
  );
}
