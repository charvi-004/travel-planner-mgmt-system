"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ItineraryTimeline } from "@/components/itinerary/timeline";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { useCurrency } from "@/contexts/currency-context";
import { getAmountFieldLabel } from "@/lib/currency";
import { ExpenseRow } from "@/components/expenses/expense-row";
import { CATEGORY_KEYS } from "@/lib/expense-categories";

export default function TripDetailPage() {
  const { currency, formatAmount, toInr } = useCurrency();
  const { id } = useParams();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [activityMap, setActivityMap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expenseForm, setExpenseForm] = useState({
    category: "FOOD",
    amount: "",
    description: "",
  });
  const [destForm, setDestForm] = useState({ name: "", country: "", city: "" });

  function loadTrip() {
    fetch(`/api/trips/${id}?activityMap=true`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setTrip(res.data.trip);
          setActivityMap(res.data.activityMap || []);
        }
        setLoading(false);
      });
  }

  useEffect(() => {
    loadTrip();
  }, [id]);

  async function addExpense(e) {
    e.preventDefault();
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tripId: id,
        ...expenseForm,
        amount: toInr(expenseForm.amount),
      }),
    });
    const data = await res.json();
    if (!data.success) {
      toast.error(data.message);
      return;
    }
    toast.success("Expense logged!");
    setExpenseForm({ category: "FOOD", amount: "", description: "" });
    loadTrip();
  }

  async function addDestination(e) {
    e.preventDefault();
    const res = await fetch("/api/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: id, ...destForm }),
    });
    const data = await res.json();
    if (!data.success) {
      toast.error(data.message);
      return;
    }
    toast.success("Destination added");
    setDestForm({ name: "", country: "", city: "" });
    loadTrip();
  }

  async function deleteTrip() {
    if (!confirm("Delete this trip and all related data?")) return;
    const res = await fetch(`/api/trips/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Trip deleted (cascade cleanup)");
      router.push("/trips");
    }
  }

  if (loading) {
    return (
      <DashboardShell title="Loading...">
        <Skeleton className="h-48 w-full" />
      </DashboardShell>
    );
  }

  if (!trip) {
    return (
      <DashboardShell title="Trip not found">
        <Button onClick={() => router.push("/trips")}>Back to trips</Button>
      </DashboardShell>
    );
  }

  const budgetPct =
    Number(trip.budget) > 0
      ? (Number(trip.totalExpense) / Number(trip.budget)) * 100
      : 0;

  return (
    <DashboardShell title={trip.title} subtitle={trip.description || formatDate(trip.startDate)}>
      <div className="flex flex-wrap gap-3 mb-6">
        <Badge>{trip.status}</Badge>
        <Badge variant="muted">
          {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
        </Badge>
        <Button variant="destructive" size="sm" onClick={deleteTrip}>
          <Trash2 className="h-4 w-4" /> Delete trip
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <GlassCard hover className="bg-gradient-to-br from-sky-500/10 to-transparent">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Budget</p>
          <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
            {formatAmount(trip.budget)}
          </p>
        </GlassCard>
        <GlassCard hover className="bg-gradient-to-br from-rose-500/10 to-transparent">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Spent</p>
          <p className="mt-2 font-display text-2xl font-bold text-rose-300 tabular-nums">
            {formatAmount(trip.totalExpense)}
          </p>
        </GlassCard>
        <GlassCard hover className="bg-gradient-to-br from-emerald-500/10 to-transparent">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Left</p>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-300 tabular-nums">
            {formatAmount(trip.remainingBudget)}
          </p>
          <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <GlassCard hover>
          <h3 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-400" /> Log expense
          </h3>
          <form onSubmit={addExpense} className="space-y-3">
            <div>
              <Label>Category</Label>
              <select
                className="select-field mt-1.5"
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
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
                className="mt-1"
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                required
                min="0"
                step={currency === "USD" ? "0.01" : "1"}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input
                className="mt-1"
                value={expenseForm.description}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, description: e.target.value })
                }
              />
            </div>
            <Button type="submit" className="w-full">
              Add expense
            </Button>
          </form>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-white mb-4">Add destination</h3>
          <form onSubmit={addDestination} className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input
                className="mt-1"
                value={destForm.name}
                onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>City</Label>
                <Input
                  className="mt-1"
                  value={destForm.city}
                  onChange={(e) => setDestForm({ ...destForm, city: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Country</Label>
                <Input
                  className="mt-1"
                  value={destForm.country}
                  onChange={(e) => setDestForm({ ...destForm, country: e.target.value })}
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full">
              Add destination
            </Button>
          </form>
        </GlassCard>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-white mb-4">Trip expenses</h3>
          <div className="space-y-2">
            {trip.expenses?.map((e, i) => (
              <ExpenseRow
                key={e.id}
                expense={{ ...e, trip: { title: trip.title } }}
                index={i}
                compact
              />
            ))}
            {!trip.expenses?.length && (
              <p className="text-slate-500 text-sm py-4 text-center">No expenses on this trip yet.</p>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Destinations</h3>
          <div className="space-y-2">
            {trip.destinations?.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm"
              >
                <p className="text-white font-medium">{d.name}</p>
                <p className="text-slate-500">
                  {d.city}, {d.country}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h3 className="text-lg font-semibold text-white mb-6">Itinerary timeline</h3>
        <ItineraryTimeline itineraries={trip.itineraries} activities={trip.activities} />
      </div>
    </DashboardShell>
  );
}
