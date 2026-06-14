"use client";

import { motion } from "motion/react";

/**
 * A Next.js template re-mounts on every navigation, so this gives each route a
 * subtle fade/slide entrance — our app-wide page transition.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-screen flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
