"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ItineraryTimeline } from "@/components/itinerary/timeline";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function ItineraryPage() {
  const [trips, setTrips] = useState([]);
  const [tripId, setTripId] = useState("");
  const [itineraries, setItineraries] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dayForm, setDayForm] = useState({ dayNumber: "1", date: "", title: "", notes: "" });
  const [actForm, setActForm] = useState({
    title: "",
    scheduledAt: "",
    location: "",
    cost: "",
  });

  useEffect(() => {
    fetch("/api/trips?limit=50")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data.trips.length) {
          setTrips(res.data.trips);
          setTripId(res.data.trips[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!tripId) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/itineraries?tripId=${tripId}`).then((r) => r.json()),
      fetch(`/api/activities?tripId=${tripId}`).then((r) => r.json()),
    ]).then(([itRes, actRes]) => {
      if (itRes.success) setItineraries(itRes.data.itineraries);
      if (actRes.success) setActivities(actRes.data.activities);
      setLoading(false);
    });
  }, [tripId]);

  async function addDay(e) {
    e.preventDefault();
    const res = await fetch("/api/itineraries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tripId,
        dayNumber: Number(dayForm.dayNumber),
        date: dayForm.date,
        title: dayForm.title,
        notes: dayForm.notes,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Itinerary day added");
      setItineraries((prev) => [...prev, data.data.itinerary]);
    }
  }

  async function addActivity(e) {
    e.preventDefault();
    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tripId,
        title: actForm.title,
        scheduledAt: actForm.scheduledAt,
        location: actForm.location,
        cost: Number(actForm.cost) || 0,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Activity scheduled");
      setActivities((prev) => [...prev, data.data.activity]);
    }
  }

  const mergedItineraries = itineraries.map((it) => ({
    ...it,
    activities: activities.filter(
      (a) =>
        a.itineraryId === it.id ||
        (!a.itineraryId &&
          new Date(a.scheduledAt).toDateString() === new Date(it.date).toDateString())
    ),
  }));

  return (
    <DashboardShell
      title="Itinerary"
      subtitle="Timeline view with destination–activity SQL mapping"
    >
      <div className="mb-6">
        <Label>Select trip</Label>
        <select
          className="mt-1 w-full max-w-md h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white"
          value={tripId}
          onChange={(e) => setTripId(e.target.value)}
        >
          {trips.map((t) => (
            <option key={t.id} value={t.id} className="bg-slate-900">
              {t.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <GlassCard>
          <h3 className="font-semibold text-white mb-3">Add itinerary day</h3>
          <form onSubmit={addDay} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Day #</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={dayForm.dayNumber}
                  onChange={(e) => setDayForm({ ...dayForm, dayNumber: e.target.value })}
                />
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  className="mt-1"
                  value={dayForm.date}
                  onChange={(e) => setDayForm({ ...dayForm, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <Label>Title</Label>
              <Input
                className="mt-1"
                value={dayForm.title}
                onChange={(e) => setDayForm({ ...dayForm, title: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Add day
            </Button>
          </form>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-white mb-3">Schedule activity</h3>
          <form onSubmit={addActivity} className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                className="mt-1"
                value={actForm.title}
                onChange={(e) => setActForm({ ...actForm, title: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Date & time</Label>
              <Input
                type="datetime-local"
                className="mt-1"
                value={actForm.scheduledAt}
                onChange={(e) => setActForm({ ...actForm, scheduledAt: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                className="mt-1"
                value={actForm.location}
                onChange={(e) => setActForm({ ...actForm, location: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full">
              Add activity
            </Button>
          </form>
        </GlassCard>
      </div>

      {loading ? (
        <Skeleton className="h-64" />
      ) : (
        <ItineraryTimeline
          itineraries={mergedItineraries.length ? mergedItineraries : null}
          activities={activities}
        />
      )}
    </DashboardShell>
  );
}
