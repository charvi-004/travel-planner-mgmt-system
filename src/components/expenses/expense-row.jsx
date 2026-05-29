"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useCurrency } from "@/contexts/currency-context";
import { getCategoryMeta } from "@/lib/expense-categories";
import { ExpenseCategoryBadge } from "./expense-category-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ExpenseRow({ expense, index = 0, onDelete, compact }) {
  const { formatAmount } = useCurrency();
  const meta = getCategoryMeta(expense.category);
  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className={cn(
        "group flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 transition-all hover:border-white/12 hover:bg-white/[0.05]",
        compact && "p-3"
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1",
          meta.bg,
          meta.border
        )}
      >
        <Icon className={cn("h-5 w-5", meta.text)} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-semibold text-white">
            {expense.description || meta.label}
          </p>
          {!compact && <ExpenseCategoryBadge category={expense.category} size="sm" showLabel={false} />}
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {expense.trip?.title || "Trip"} · {formatDate(expense.expenseDate)}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="font-display text-lg font-semibold text-emerald-300 tabular-nums">
          {formatAmount(expense.amount)}
        </span>
        {onDelete && (
          <Button
            size="icon"
            variant="ghost"
            className="opacity-0 group-hover:opacity-100 h-9 w-9 text-slate-500 hover:text-rose-400"
            onClick={() => onDelete(expense.id)}
            aria-label="Delete expense"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}
