"use client";

import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import { Search, Receipt } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ExpenseRow } from "@/components/expenses/expense-row";
import { CategoryFilter } from "@/components/expenses/category-filter";
import { QuickAddExpense } from "@/components/expenses/quick-add-expense";
import { SpendingHero } from "@/components/expenses/spending-hero";
import { useCurrency } from "@/contexts/currency-context";
import { getAmountFieldLabel } from "@/lib/currency";
import { CATEGORY_KEYS } from "@/lib/expense-categories";

export default function ExpensesPage() {
  const { currency, toInr } = useCurrency();
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    tripId: "",
    category: "FOOD",
    amount: "",
    description: "",
  });

  function load() {
    setLoading(true);
    const params = new URLSearchParams({ limit: "50", ...(category ? { category } : {}) });
    Promise.all([
      fetch(`/api/expenses?${params}`).then((r) => r.json()),
      fetch("/api/trips?limit=50").then((r) => r.json()),
      fetch("/api/analytics?type=overview").then((r) => r.json()),
    ]).then(([expRes, tripRes, analyticsRes]) => {
      if (expRes.success) setExpenses(expRes.data.expenses);
      if (tripRes.success) setTrips(tripRes.data.trips);
      if (analyticsRes.success) {
        setStats(analyticsRes.data.stats);
        setCategories(analyticsRes.data.categories);
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    load();
  }, [category]);

  const filtered = useMemo(() => {
    if (!search.trim()) return expenses;
    const q = search.toLowerCase();
    return expenses.filter(
      (e) =>
        e.description?.toLowerCase().includes(q) ||
        e.category?.toLowerCase().includes(q) ||
        e.trip?.title?.toLowerCase().includes(q)
    );
  }, [expenses, search]);

  const categoryCounts = useMemo(() => {
    const counts = { all: expenses.length };
    CATEGORY_KEYS.forEach((k) => {
      counts[k] = expenses.filter((e) => e.category === k).length;
    });
    return counts;
  }, [expenses]);

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: toInr(form.amount) }),
    });
    const data = await res.json();
    if (!data.success) {
      toast.error(data.message);
      return;
    }
    toast.success("Expense logged!");
    setForm({ tripId: form.tripId, category: "FOOD", amount: "", description: "" });
    load();
  }

  async function removeExpense(id) {
    if (!confirm("Remove this expense?")) return;
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Removed");
      load();
    }
  }

  return (
    <DashboardShell
      title="Expenses"
      subtitle="Log, filter, and understand every purchase on your trips."
    >
      {!loading && (
        <div className="mb-8">
          <SpendingHero stats={stats} categories={categories} />
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-12">
        <div className="xl:col-span-4 space-y-6">
          <GlassCard hover>
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <Receipt className="h-5 w-5 text-emerald-400" />
              Add expense
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-5">Saved in INR · shown in your chosen currency</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Trip</Label>
                <select
                  className="select-field mt-1.5"
                  value={form.tripId}
                  onChange={(e) => setForm({ ...form, tripId: e.target.value })}
                  required
                >
                  <option value="" className="bg-slate-900">Select trip</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id} className="bg-slate-900">
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Category</Label>
                <select
                  className="select-field mt-1.5"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORY_KEYS.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>{getAmountFieldLabel(currency)}</Label>
                <Input
                  type="number"
                  className="mt-1.5 text-lg font-semibold"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                  min="0"
                  step={currency === "USD" ? "0.01" : "1"}
                />
              </div>
              <div>
                <Label>What was it for?</Label>
                <Input
                  className="mt-1.5"
                  placeholder="e.g. Dinner at marina"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full h-11">
                Save expense
              </Button>
            </form>
          </GlassCard>
        </div>

        <div className="xl:col-span-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              className="pl-11"
              placeholder="Search expenses, trips, categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <CategoryFilter value={category} onChange={setCategory} counts={categoryCounts} />

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length ? (
            <div className="space-y-2">
              {filtered.map((e, i) => (
                <ExpenseRow
                  key={e.id}
                  expense={e}
                  index={i}
                  onDelete={removeExpense}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Receipt}
              title={search ? "No matches" : "No expenses yet"}
              description={
                search
                  ? "Try a different search or clear filters."
                  : "Tap the + button or use the form to log your first expense."
              }
            />
          )}
        </div>
      </div>

      {trips.length > 0 && (
        <QuickAddExpense trips={trips} onAdded={load} defaultTripId={trips[0]?.id} />
      )}
    </DashboardShell>
  );
}
