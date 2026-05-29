"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { TripCard } from "@/components/trips/trip-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useCurrency } from "@/contexts/currency-context";
import { getBudgetFieldLabel } from "@/lib/currency";

function CreateTripDialog({ onCreated }) {
  const { currency, toInr } = useCurrency();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    budget: "",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, budget: toInr(form.budget) }),
    });
    const data = await res.json();
    setLoading(false);

    if (!data.success) {
      toast.error(data.message || "Failed to create trip");
      return;
    }

    toast.success("Trip created!");
    setOpen(false);
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> New trip
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create trip</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Title</Label>
            <Input
              className="mt-1"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Description</Label>
            <Input
              className="mt-1"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Start date</Label>
              <Input
                type="date"
                className="mt-1"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>End date</Label>
              <Input
                type="date"
                className="mt-1"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <Label>{getBudgetFieldLabel(currency)}</Label>
            <Input
              type="number"
              className="mt-1"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              required
              min="0"
              step={currency === "USD" ? "0.01" : "1"}
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Stored in INR · switch display with the currency toggle
            </p>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating..." : "Create trip"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  function loadTrips() {
    setLoading(true);
    const q = new URLSearchParams({ join: "true", ...(search ? { search } : {}) });
    fetch(`/api/trips?${q}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setTrips(res.data.trips || []);
        setLoading(false);
      });
  }

  useEffect(() => {
    const t = setTimeout(loadTrips, 300);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <DashboardShell
      title="Trips"
      subtitle="Manage adventures — fetched with SQL INNER JOIN"
    >
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            className="pl-10"
            placeholder="Search trips..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <CreateTripDialog onCreated={loadTrips} />
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : trips.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip, i) => (
            <TripCard key={trip.id} trip={trip} index={i} />
          ))}
        </div>
      ) : (
        <p className="text-slate-500">No trips found. Create your first trip!</p>
      )}
    </DashboardShell>
  );
}
