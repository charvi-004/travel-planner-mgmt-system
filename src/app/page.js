"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  Wallet,
  PieChart,
  Shield,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    icon: Wallet,
    title: "Log in seconds",
    desc: "Quick-add expenses with categories, notes, and trip links — no spreadsheet pain.",
  },
  {
    icon: PieChart,
    title: "See where money goes",
    desc: "Charts and per-trip budget bars so you always know what's left to spend.",
  },
  {
    icon: IndianRupee,
    title: "INR native, USD optional",
    desc: "Track in rupees by default. Flip to dollars anytime with live conversion.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden app-bg">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80')] bg-cover bg-center opacity-[0.07]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-glow">
            <Compass className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold text-white">VoyageVault</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Get started</Link>
          </Button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-12 pb-28 md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
            <Shield className="h-3.5 w-3.5" /> Travel planning · Expense clarity
          </span>
          <h1 className="mt-6 font-display text-4xl md:text-6xl font-bold text-white leading-[1.1]">
            Every trip has a story.
            <span className="block gradient-text mt-2">Every rupee has a place.</span>
          </h1>
          <p className="mt-6 text-lg text-slate-400 leading-relaxed">
            VoyageVault helps you plan adventures and track spending with a calm,
            beautiful dashboard — so you enjoy the journey without budget anxiety.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button size="lg" asChild>
              <Link href="/register">
                Start tracking free <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/login">Open dashboard</Link>
            </Button>
          </div>
        </motion.div>

        <div className="mt-20 grid gap-5 md:grid-cols-3">
          {highlights.map((h, i) => (
            <motion.div
              key={h.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1 }}
              className="card-surface-hover p-6"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 ring-1 ring-emerald-500/20">
                <h.icon className="h-6 w-6 text-emerald-400" />
              </div>
              <h3 className="font-display font-semibold text-white">{h.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{h.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
