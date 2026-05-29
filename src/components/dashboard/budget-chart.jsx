"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { GlassCard } from "@/components/ui/glass-card";
import { useCurrency } from "@/contexts/currency-context";
import { inrToUsd } from "@/lib/currency";

export function BudgetChart({ data }) {
  const { currency } = useCurrency();

  const toChartValue = (inr) =>
    currency === "USD" ? inrToUsd(inr) : Number(inr) || 0;

  const chartData = (data || []).map((row) => ({
    name: row.title?.slice(0, 10) || "Trip",
    spent: toChartValue(row.totalExpense || row.calculatedSum || 0),
    budget: toChartValue(row.budget || 0),
  }));

  if (!chartData.length) {
    return (
      <GlassCard>
        <h3 className="font-display text-lg font-semibold text-white">Budget vs spent</h3>
        <p className="mt-2 text-sm text-slate-500">Create a trip to compare budgets.</p>
      </GlassCard>
    );
  }

  const formatTick = (v) =>
    currency === "USD"
      ? `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
      : `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`;

  return (
    <GlassCard className="h-[340px]" hover>
      <h3 className="font-display text-lg font-semibold text-white mb-1">Budget vs spent</h3>
      <p className="text-xs text-slate-500 mb-4">Per trip comparison</p>
      <ResponsiveContainer width="100%" height="78%">
        <BarChart data={chartData} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
          <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatTick} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "#0f1629",
              border: "1px solid rgba(52, 211, 153, 0.2)",
              borderRadius: "12px",
            }}
            formatter={(value, name) => {
              const label = name === "budget" ? "Budget" : "Spent";
              const formatted =
                currency === "USD"
                  ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value)
                  : new Intl.NumberFormat("en-IN", {
                      style: "currency",
                      currency: "INR",
                      maximumFractionDigits: 0,
                    }).format(value);
              return [formatted, label];
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="budget" name="Budget" fill="#38bdf8" radius={[6, 6, 0, 0]} />
          <Bar dataKey="spent" name="Spent" fill="#34d399" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </GlassCard>
  );
}
