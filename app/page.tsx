"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { HeroScene } from "@/components/three/HeroScene";
import {
  AnimatedNumber,
  GradientText,
  Magnetic,
  Marquee,
  Reveal,
  TiltCard,
} from "@/components/ui/motion-primitives";
import {
  IconArrowRight,
  IconCalendarStats,
  IconUsersGroup,
  IconWand,
  IconBolt,
  IconShieldCheck,
  IconSparkles,
} from "@tabler/icons-react";

const features = [
  {
    icon: IconWand,
    title: "Fair auto-scheduling",
    desc: "One click distributes WFH weeks equally across your whole team for the next 6 months.",
  },
  {
    icon: IconUsersGroup,
    title: "Rotation you control",
    desc: "Pin people to Week 1, 2, 3… and the cycle repeats. Leave blanks and we fill them fairly.",
  },
  {
    icon: IconCalendarStats,
    title: "Drag-and-drop calendar",
    desc: "Rearrange, multi-select, reassign or remove any day on a beautiful interactive calendar.",
  },
];

const steps = [
  { n: "01", title: "Add your team", desc: "Drop in everyone who shares the WFH rotation." },
  { n: "02", title: "Set the weekly limit", desc: "Choose how many people work from home each week." },
  { n: "03", title: "Generate & fine-tune", desc: "Get a fair 6-month plan, then tweak it by hand." },
];

const marqueeItems = [
  "Fair distribution",
  "6-month horizon",
  "Drag & drop",
  "Rotation presets",
  "Weekend-aware",
  "Bulk edit",
  "Instant regenerate",
];

export default function LandingPage() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <main className="grain relative flex-1 overflow-hidden">
      {/* Nav */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6">
        <span className="font-display text-lg font-semibold tracking-tight">
          Remote<span className="text-teal-600">Flow</span>
        </span>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition hover:text-slate-900"
          >
            Login
          </Link>
          <Magnetic>
            <Link
              href="/signup"
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-teal-600/30 transition hover:bg-teal-500"
            >
              Sign Up
            </Link>
          </Magnetic>
        </nav>
      </header>

      {/* Hero */}
      <section
        ref={ref}
        className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-6 pt-10 pb-24 lg:grid-cols-2 lg:pt-16"
      >
        <motion.div style={{ y: heroY, opacity: heroOpacity }}>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur"
          >
            <IconSparkles className="h-3.5 w-3.5 text-amber-600" />
            Smart Work From Home Arrangement Tool
          </motion.span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            <Reveal>Who&apos;s home this week?</Reveal>
            <Reveal delay={0.08}>
              <GradientText>Sorted.</GradientText>
            </Reveal>
          </h1>

          <Reveal delay={0.16}>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              RemoteFlow balances WFH days across your entire team and lets you
              fine-tune the schedule with drag-and-drop — no more spreadsheets,
              no more arguments.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Magnetic strength={0.5}>
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 px-6 py-3 font-medium text-white shadow-lg shadow-rose-600/30 transition hover:opacity-90"
                >
                  Get started free
                  <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              </Magnetic>
              <Link
                href="/login"
                className="rounded-xl border border-black/10 px-6 py-3 font-medium text-slate-800 backdrop-blur transition hover:bg-white/60"
              >
                I already have an account
              </Link>
            </div>
          </Reveal>
        </motion.div>

        {/* 3D scene — kept in a vivid deep-gradient panel so the glow still pops
            against the bright page. */}
        <div className="relative h-[360px] w-full overflow-hidden rounded-[2rem] shadow-[0_30px_80px_-30px_rgba(120,60,30,0.45)] ring-1 ring-black/10 sm:h-[460px] lg:h-[560px]">
          <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-[#1a0f0a] via-[#241410] to-[#0a0807]" />
          <HeroScene />
        </div>
      </section>

      {/* Marquee */}
      <div className="relative z-10 border-y border-black/5 bg-white/40 py-4">
        <Marquee
          items={marqueeItems.map((t) => (
            <span
              key={t}
              className="flex items-center gap-2 text-sm font-medium text-slate-600"
            >
              <IconBolt className="h-4 w-4 text-teal-600" />
              {t}
            </span>
          ))}
        />
      </div>

      {/* Features */}
      <section className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Everything you need to run a{" "}
            <GradientText>fair rotation</GradientText>
          </h2>
          <p className="mt-3 text-slate-600">
            Powerful scheduling, wrapped in an interface your team will actually
            enjoy using.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <TiltCard className="h-full">
                <f.icon className="h-8 w-8 text-teal-600" />
                <h3 className="mt-4 font-display text-lg font-semibold">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12">
        <Reveal className="text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Up and running in <GradientText>three steps</GradientText>
          </h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="glass h-full rounded-2xl p-6">
                <span className="font-display text-3xl font-bold text-transparent [-webkit-text-stroke:1px_rgba(225,29,72,0.55)]">
                  {s.n}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-6 py-20">
        <div className="glass grid grid-cols-1 gap-8 rounded-3xl p-10 sm:grid-cols-3">
          {[
            { label: "Months planned ahead", value: 6, suffix: "" },
            { label: "Days scheduled per run", value: 260, suffix: "+" },
            { label: "Spreadsheets needed", value: 0, suffix: "" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-4xl font-bold">
                <GradientText>
                  <AnimatedNumber value={s.value} />
                  {s.suffix}
                </GradientText>
              </div>
              <p className="mt-2 text-sm text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto w-full max-w-4xl px-6 pb-28">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-3xl p-12 text-center">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-600/30 blur-3xl" />
            <IconShieldCheck className="mx-auto h-10 w-10 text-teal-600" />
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
              Ready for a fairer rotation?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-slate-600">
              Create your free account and generate a balanced 6-month schedule
              in under a minute.
            </p>
            <Magnetic strength={0.5}>
              <Link
                href="/signup"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 px-8 py-3.5 font-medium text-white shadow-lg shadow-rose-600/30 transition hover:opacity-90"
              >
                Start scheduling
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </div>
        </Reveal>
      </section>

      <footer className="relative z-10 border-t border-black/5 px-6 py-8 text-center text-sm text-slate-500">
        Remote<span className="text-teal-600">Flow</span> — smart work-from-home
        scheduling.
      </footer>
    </main>
  );
}
