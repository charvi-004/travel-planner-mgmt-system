"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCurrency } from "@/contexts/currency-context";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const statusStyles = {
  PLANNED: "default",
  ACTIVE: "success",
  COMPLETED: "muted",
  CANCELLED: "warning",
};

export function TripCard({ trip, index = 0 }) {
  const { formatAmount } = useCurrency();
  const budget = Number(trip.budget || 0);
  const spent = Number(trip.totalExpense || 0);
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const healthy = pct < 80;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Link
        href={`/trips/${trip.id}`}
        className="card-surface-hover group flex flex-col gap-4 p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-white group-hover:text-emerald-300 transition-colors truncate">
              {trip.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
            </p>
          </div>
          <Badge variant={statusStyles[trip.status] || "muted"}>{trip.status}</Badge>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500">Spent</span>
            <span className="font-medium text-white tabular-nums">
              {formatAmount(spent)}{" "}
              <span className="text-slate-500 font-normal">/ {formatAmount(budget)}</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                healthy
                  ? "bg-gradient-to-r from-emerald-400 to-teal-500"
                  : pct < 95
                    ? "bg-gradient-to-r from-amber-400 to-orange-500"
                    : "bg-gradient-to-r from-rose-500 to-red-500"
              )}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end text-xs font-medium text-emerald-400/0 group-hover:text-emerald-400 transition-all">
          View trip <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </div>
      </Link>
    </motion.div>
  );
}
