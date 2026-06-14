"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import {
  IconCalendarStats,
  IconUsersGroup,
  IconWand,
  IconArrowRight,
} from "@tabler/icons-react";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
});

const features = [
  {
    icon: IconWand,
    title: "Fair auto-scheduling",
    desc: "One click distributes WFH weeks equally across your whole team for the next 6 months.",
  },
  {
    icon: IconUsersGroup,
    title: "Unlimited employees",
    desc: "Add as many people as you like. New hires roll in automatically from the next month.",
  },
  {
    icon: IconCalendarStats,
    title: "Drag-and-drop overrides",
    desc: "Rearrange, remove, or manually assign any day right on a beautiful interactive calendar.",
  },
];

export default function LandingPage() {
  return (
    <main className="relative flex-1 overflow-hidden">
      <AuroraBackground />

      {/* Nav */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">
          Remote<span className="text-indigo-400">Flow</span>
        </span>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
          >
            Sign Up
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pt-10 pb-20 lg:grid-cols-2 lg:pt-20">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300"
          >
            Smart Work From Home Arrangement Tool
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
          >
            Fair work-from-home,{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-sky-400 bg-clip-text text-transparent">
              automated &amp; visualized
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="mt-5 max-w-xl text-lg text-slate-400"
          >
            RemoteFlow balances WFH days across your entire team and lets you
            fine-tune the schedule with drag-and-drop — no more spreadsheets, no
            more arguments.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/signup"
              className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
            >
              Get started free
              <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/10 px-6 py-3 font-medium text-slate-200 transition hover:bg-white/5"
            >
              I already have an account
            </Link>
          </motion.div>
        </div>

        <div className="relative h-[320px] w-full sm:h-[420px] lg:h-[520px]">
          <HeroScene />
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm"
            >
              <f.icon className="h-8 w-8 text-indigo-400" />
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
