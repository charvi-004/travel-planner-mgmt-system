"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCurrency } from "@/contexts/currency-context";
import { getAmountFieldLabel } from "@/lib/currency";
import { CATEGORY_KEYS, getCategoryMeta } from "@/lib/expense-categories";

export function QuickAddExpense({ trips, onAdded, defaultTripId }) {
  const { currency, toInr, symbol } = useCurrency();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    tripId: defaultTripId || "",
    category: "FOOD",
    amount: "",
    description: "",
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.tripId) {
      toast.error("Pick a trip first");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: toInr(form.amount),
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!data.success) {
      toast.error(data.message || "Could not save");
      return;
    }

    toast.success("Expense logged!", {
      description: `${symbol}${form.amount} added to your trip`,
    });
    setForm({ tripId: form.tripId, category: "FOOD", amount: "", description: "" });
    setOpen(false);
    onAdded?.(data.data);
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-glow lg:bottom-8 lg:right-8"
        aria-label="Quick add expense"
      >
        <Plus className="h-7 w-7" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-3xl border border-white/10 bg-[var(--surface)] p-6 shadow-2xl lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20">
                    <Sparkles className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-white">Log expense</h3>
                    <p className="text-xs text-slate-500">Takes 10 seconds</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Trip</Label>
                  <select
                    className="select-field mt-1.5"
                    value={form.tripId}
                    onChange={(e) => setForm({ ...form, tripId: e.target.value })}
                    required
                  >
                    <option value="" className="bg-slate-900">
                      Select trip
                    </option>
                    {trips.map((t) => (
                      <option key={t.id} value={t.id} className="bg-slate-900">
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>Category</Label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {CATEGORY_KEYS.slice(0, 6).map((key) => {
                      const meta = getCategoryMeta(key);
                      const Icon = meta.icon;
                      const selected = form.category === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setForm({ ...form, category: key })}
                          className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-[10px] font-medium transition-all ${
                            selected
                              ? `${meta.bg} ${meta.border} ${meta.text}`
                              : "border-white/5 bg-white/[0.02] text-slate-500 hover:border-white/10"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {meta.label.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>{getAmountFieldLabel(currency)}</Label>
                    <Input
                      type="number"
                      className="mt-1.5 text-lg font-semibold"
                      placeholder="0"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      required
                      min="0"
                      step={currency === "USD" ? "0.01" : "1"}
                      autoFocus
                    />
                  </div>
                  <div>
                    <Label>Note</Label>
                    <Input
                      className="mt-1.5"
                      placeholder="Coffee, taxi…"
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 text-base" disabled={loading}>
                  {loading ? "Saving…" : "Add to trip"}
                </Button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
