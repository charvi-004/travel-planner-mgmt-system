"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SpendingHero } from "@/components/expenses/spending-hero";
import { BudgetChart } from "@/components/dashboard/budget-chart";
import { ExpensePie } from "@/components/dashboard/expense-pie";
import { RecentExpenses } from "@/components/dashboard/recent-expenses";
import { TripBudgetCards } from "@/components/expenses/trip-budget-cards";
import { TripCard } from "@/components/trips/trip-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics?type=overview").then((r) => r.json()),
      fetch("/api/expenses?limit=8").then((r) => r.json()),
    ]).then(([analyticsRes, expensesRes]) => {
      if (analyticsRes.success) setData(analyticsRes.data);
      if (expensesRes.success) setRecentExpenses(expensesRes.data.expenses);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      title="Spending overview"
      subtitle="A clear picture of your travel money — budgets, categories, and recent activity."
      actions={
        <Button asChild size="sm">
          <Link href="/expenses">
            <Plus className="h-4 w-4" /> Log expense
          </Link>
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-40 rounded-3xl" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <SpendingHero stats={data?.stats} categories={data?.categories} />
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {loading ? (
          <>
            <Skeleton className="h-[340px] rounded-2xl" />
            <Skeleton className="h-[340px] rounded-2xl" />
          </>
        ) : (
          <>
            <ExpensePie categories={data?.categories} />
            <BudgetChart data={data?.trips} />
          </>
        )}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {loading ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : (
            <RecentExpenses expenses={recentExpenses} />
          )}
        </div>
        <div className="lg:col-span-2 space-y-6">
          {!loading && <TripBudgetCards trips={data?.trips} />}
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Trips
            </h3>
            {loading ? (
              <Skeleton className="h-32" />
            ) : data?.trips?.length ? (
              <div className="space-y-3">
                {data.trips.slice(0, 3).map((trip, i) => (
                  <TripCard key={trip.id} trip={trip} index={i} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Create a trip to start tracking.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
