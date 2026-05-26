"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "./Icon";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/25 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="glass-card-elevated fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-lg rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:bottom-auto lg:left-1/2 lg:top-1/2 lg:max-h-[90vh] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-y-auto lg:rounded-2xl"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-title text-on-surface">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-low"
                aria-label="Close"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
