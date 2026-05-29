"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";
import { cn } from "@/lib/utils";

export function TripBudgetCards({ trips }) {
  const { formatAmount } = useCurrency();

  if (!trips?.length) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
        Budget by trip
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {trips.slice(0, 6).map((trip, i) => {
          const budget = Number(trip.budget || 0);
          const spent = Number(trip.totalExpense || trip.calculatedSum || 0);
          const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
          const healthy = pct < 75;
          const warning = pct >= 75 && pct < 95;

          return (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={`/trips/${trip.id}`}
                className="card-surface-hover flex flex-col gap-3 p-4 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                    {trip.title}
                  </p>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Spent</span>
                  <span className="font-medium text-white tabular-nums">
                    {formatAmount(spent)}{" "}
                    <span className="text-slate-500">/ {formatAmount(budget)}</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      healthy && "bg-gradient-to-r from-emerald-400 to-teal-500",
                      warning && "bg-gradient-to-r from-amber-400 to-orange-500",
                      !healthy && !warning && "bg-gradient-to-r from-rose-500 to-red-500"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  {formatAmount(budget - spent)} left · {pct.toFixed(0)}% used
                </p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
