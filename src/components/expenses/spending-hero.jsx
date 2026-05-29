"use client";

import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Wallet, PiggyBank } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";

export function SpendingHero({ stats, categories }) {
  const { formatAmount } = useCurrency();

  const totalSpent = Number(stats?.totalSpent ?? 0);
  const totalBudget = Number(stats?.totalBudget ?? 0);
  const remaining = Number(stats?.totalRemaining ?? 0);
  const pctUsed = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;
  const onTrack = pctUsed <= 85;

  const cards = [
    {
      label: "Total spent",
      value: formatAmount(totalSpent),
      icon: Wallet,
      accent: "from-rose-500/20 to-orange-500/10",
      iconColor: "text-rose-400",
    },
    {
      label: "Budget pool",
      value: formatAmount(totalBudget),
      icon: PiggyBank,
      accent: "from-sky-500/20 to-blue-500/10",
      iconColor: "text-sky-400",
    },
    {
      label: "Still available",
      value: formatAmount(remaining),
      icon: onTrack ? TrendingDown : TrendingUp,
      accent: onTrack
        ? "from-emerald-500/20 to-teal-500/10"
        : "from-amber-500/20 to-yellow-500/10",
      iconColor: onTrack ? "text-emerald-400" : "text-amber-400",
    },
    {
      label: "Categories",
      value: String(categories?.length ?? 0),
      icon: Wallet,
      accent: "from-violet-500/20 to-purple-500/10",
      iconColor: "text-violet-400",
      suffix: " active",
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-[var(--surface)] to-teal-500/5 p-6 md:p-8"
      >
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-medium text-emerald-300/90">Your travel spending</p>
          <p className="mt-1 font-display text-3xl md:text-4xl font-bold text-white tabular-nums">
            {formatAmount(totalSpent)}
          </p>
          <p className="mt-2 text-sm text-slate-400">
            {onTrack ? (
              <>You&apos;ve used <span className="text-emerald-400 font-medium">{pctUsed.toFixed(0)}%</span> of your total trip budgets — nice pace.</>
            ) : (
              <>You&apos;ve used <span className="text-amber-400 font-medium">{pctUsed.toFixed(0)}%</span> of budgets — keep an eye on the rest.</>
            )}
          </p>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pctUsed}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${
                pctUsed > 90
                  ? "bg-gradient-to-r from-rose-500 to-orange-500"
                  : pctUsed > 70
                    ? "bg-gradient-to-r from-amber-400 to-orange-500"
                    : "bg-gradient-to-r from-emerald-400 to-teal-500"
              }`}
            />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className={`card-surface flex items-center gap-4 p-4 bg-gradient-to-br ${card.accent}`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/20">
                <Icon className={`h-5 w-5 ${card.iconColor}`} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="font-display text-lg font-bold text-white tabular-nums">
                  {card.value}
                  {card.suffix && (
                    <span className="text-sm font-normal text-slate-400">{card.suffix}</span>
                  )}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
