"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { ExpenseRow } from "@/components/expenses/expense-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Wallet } from "lucide-react";

export function RecentExpenses({ expenses, limit = 5 }) {
  const items = (expenses || []).slice(0, limit);

  return (
    <GlassCard hover className="!p-0 overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Recent spending</h3>
          <p className="text-xs text-slate-500">Latest transactions</p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/expenses">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
      <div className="p-4 space-y-2">
        {items.length ? (
          items.map((e, i) => (
            <ExpenseRow key={e.id} expense={e} index={i} compact />
          ))
        ) : (
          <EmptyState
            icon={Wallet}
            title="No expenses yet"
            description="Start logging what you spend on your trips."
            action={
              <Button asChild size="sm">
                <Link href="/expenses">Log first expense</Link>
              </Button>
            }
            className="border-0 bg-transparent py-8"
          />
        )}
      </div>
    </GlassCard>
  );
}
