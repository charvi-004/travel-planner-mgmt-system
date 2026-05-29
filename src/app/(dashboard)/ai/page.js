"use client";

import { useState } from "react";
import { Sparkles, MapPin, Calculator, Calendar } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrency } from "@/contexts/currency-context";
import { getBudgetFieldLabel } from "@/lib/currency";

export default function AIPage() {
  const { currency, formatAmount, toInr } = useCurrency();
  const [loading, setLoading] = useState("");
  const [itineraryResult, setItineraryResult] = useState(null);
  const [destResult, setDestResult] = useState(null);
  const [budgetResult, setBudgetResult] = useState(null);

  const [itineraryForm, setItineraryForm] = useState({
    destination: "Tokyo, Japan",
    days: 5,
    budget: 250000,
  });
  const [destForm, setDestForm] = useState({
    interests: "culture, food, nature",
    season: "spring",
  });
  const [budgetForm, setBudgetForm] = useState({
    destination: "Paris, France",
    days: 7,
    travelers: 2,
    style: "mid-range",
  });

  async function callAI(action, params, setter) {
    setLoading(action);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...params }),
      });
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message);
        return;
      }
      setter(data.data);
      toast.success(
        data.data.source === "ai"
          ? "AI suggestions ready"
          : "Suggestions ready (demo mode — add OPENAI_API_KEY for AI)"
      );
    } catch {
      toast.error("Request failed");
    } finally {
      setLoading("");
    }
  }

  return (
    <DashboardShell
      title="AI Travel Assistant"
      subtitle="Lightweight API suggestions — no agents or vector DB"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-cyan-400" />
            <h3 className="font-semibold text-white">Itinerary suggestions</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label>Destination</Label>
              <Input
                className="mt-1"
                value={itineraryForm.destination}
                onChange={(e) =>
                  setItineraryForm({ ...itineraryForm, destination: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Days</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={itineraryForm.days}
                  onChange={(e) =>
                    setItineraryForm({ ...itineraryForm, days: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>{getBudgetFieldLabel(currency)}</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={itineraryForm.budget}
                  onChange={(e) =>
                    setItineraryForm({ ...itineraryForm, budget: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <Button
              className="w-full"
              disabled={loading === "itinerary"}
              onClick={() =>
                callAI(
                  "itinerary",
                  { ...itineraryForm, budget: toInr(itineraryForm.budget) },
                  setItineraryResult
                )
              }
            >
              <Sparkles className="h-4 w-4" />
              {loading === "itinerary" ? "Generating..." : "Suggest itinerary"}
            </Button>
          </div>
          {itineraryResult && (
            <pre className="mt-4 text-xs text-slate-400 overflow-auto max-h-48 p-3 rounded-xl bg-black/30">
              {JSON.stringify(itineraryResult.suggestions, null, 2)}
            </pre>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-5 w-5 text-violet-400" />
            <h3 className="font-semibold text-white">Destination recommendations</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label>Interests</Label>
              <Input
                className="mt-1"
                value={destForm.interests}
                onChange={(e) => setDestForm({ ...destForm, interests: e.target.value })}
              />
            </div>
            <div>
              <Label>Season</Label>
              <Input
                className="mt-1"
                value={destForm.season}
                onChange={(e) => setDestForm({ ...destForm, season: e.target.value })}
              />
            </div>
            <Button
              className="w-full"
              disabled={loading === "destinations"}
              onClick={() => callAI("destinations", destForm, setDestResult)}
            >
              <Sparkles className="h-4 w-4" />
              {loading === "destinations" ? "Finding..." : "Recommend destinations"}
            </Button>
          </div>
          {destResult && (
            <ul className="mt-4 space-y-2">
              {(Array.isArray(destResult.destinations)
                ? destResult.destinations
                : []
              ).map((d, i) => (
                <li
                  key={i}
                  className="text-sm rounded-lg border border-white/10 p-2 text-slate-300"
                >
                  <span className="text-white font-medium">{d.name}</span>, {d.country}
                  {d.reason && <span className="block text-xs text-slate-500">{d.reason}</span>}
                  {d.estimatedDailyBudget != null && (
                    <span className="block text-xs text-cyan-500/80">
                      ~{formatAmount(d.estimatedDailyBudget)}/day
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="h-5 w-5 text-emerald-400" />
            <h3 className="font-semibold text-white">Budget estimator</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label>Destination</Label>
              <Input
                className="mt-1"
                value={budgetForm.destination}
                onChange={(e) =>
                  setBudgetForm({ ...budgetForm, destination: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Days</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={budgetForm.days}
                  onChange={(e) =>
                    setBudgetForm({ ...budgetForm, days: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Travelers</Label>
                <Input
                  type="number"
                  className="mt-1"
                  value={budgetForm.travelers}
                  onChange={(e) =>
                    setBudgetForm({ ...budgetForm, travelers: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div>
              <Label>Style</Label>
              <select
                className="mt-1 w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white"
                value={budgetForm.style}
                onChange={(e) => setBudgetForm({ ...budgetForm, style: e.target.value })}
              >
                <option value="budget" className="bg-slate-900">
                  Budget
                </option>
                <option value="mid-range" className="bg-slate-900">
                  Mid-range
                </option>
                <option value="luxury" className="bg-slate-900">
                  Luxury
                </option>
              </select>
            </div>
            <Button
              className="w-full"
              disabled={loading === "budget"}
              onClick={() => callAI("budget", budgetForm, setBudgetResult)}
            >
              <Sparkles className="h-4 w-4" />
              {loading === "budget" ? "Estimating..." : "Estimate budget"}
            </Button>
          </div>
          {budgetResult && (
            <div className="mt-4 text-sm space-y-2 text-slate-300">
              <p>
                Total:{" "}
                <span className="text-emerald-400 font-semibold">
                  {formatAmount(budgetResult.totalEstimate)}
                </span>
              </p>
              {budgetResult.dailyEstimate != null && (
                <p className="text-xs text-slate-500">
                  Daily: {formatAmount(budgetResult.dailyEstimate)}
                </p>
              )}
              {budgetResult.breakdown && (
                <ul className="text-xs space-y-1">
                  {Object.entries(budgetResult.breakdown).map(([k, v]) => (
                    <li key={k} className="flex justify-between">
                      <span className="capitalize">{k}</span>
                      <span>{formatAmount(v)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardShell>
  );
}
