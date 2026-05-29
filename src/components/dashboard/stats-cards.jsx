"use client";

import { motion } from "framer-motion";
import { MapPin, Wallet, Calendar, TrendingUp } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { useCurrency } from "@/contexts/currency-context";

const icons = [MapPin, Wallet, Calendar, TrendingUp];

export function StatsCards({ stats }) {
  const { formatAmount } = useCurrency();

  const cards = [
    {
      label: "Total Trips",
      value: stats?.totalTrips ?? 0,
      sub: `${stats?.activeTrips ?? 0} active`,
    },
    {
      label: "Total Spent",
      value: formatAmount(stats?.totalSpent ?? 0),
      sub: `Budget: ${formatAmount(stats?.totalBudget ?? 0)}`,
    },
    {
      label: "Upcoming",
      value: stats?.upcomingTrips ?? 0,
      sub: "trips scheduled",
    },
    {
      label: "Remaining",
      value: formatAmount(stats?.totalRemaining ?? 0),
      sub: "across all trips",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => {
        const Icon = icons[i];
        return (
          <GlassCard key={card.label} delay={i * 0.08} className="relative overflow-hidden">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-cyan-500/10 blur-2xl" />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">{card.label}</p>
                <motion.p
                  className="mt-2 text-2xl font-bold text-white"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {card.value}
                </motion.p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-2">
                <Icon className="h-5 w-5 text-cyan-400" />
              </div>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
