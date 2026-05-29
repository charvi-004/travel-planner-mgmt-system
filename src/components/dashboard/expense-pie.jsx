"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { GlassCard } from "@/components/ui/glass-card";
import { useCurrency } from "@/contexts/currency-context";
import { inrToUsd } from "@/lib/currency";
import { getCategoryMeta } from "@/lib/expense-categories";

const CHART_COLORS = ["#fbbf24", "#38bdf8", "#a78bfa", "#34d399", "#f472b6", "#94a3b8"];

export function ExpensePie({ categories }) {
  const { currency, formatAmount } = useCurrency();

  const data = (categories || []).map((c, i) => {
    const inr = Number(c.total || 0);
    const meta = getCategoryMeta(c.category);
    return {
      name: meta.label,
      value: currency === "USD" ? inrToUsd(inr) : inr,
      inr,
      color: CHART_COLORS[i % CHART_COLORS.length],
    };
  });

  if (!data.length) {
    return (
      <GlassCard>
        <h3 className="font-display text-lg font-semibold text-white">Where it goes</h3>
        <p className="mt-2 text-sm text-slate-500">Log expenses to see your spending mix.</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="h-[340px]" hover>
      <h3 className="font-display text-lg font-semibold text-white mb-1">Where it goes</h3>
      <p className="text-xs text-slate-500 mb-4">Spending by category</p>
      <ResponsiveContainer width="100%" height="78%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={3}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#0f1629",
              border: "1px solid rgba(52, 211, 153, 0.2)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(_, __, item) => [formatAmount(item.payload.inr), item.payload.name]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-2 justify-center -mt-2">
        {data.map((d) => (
          <span key={d.name} className="inline-flex items-center gap-1 text-[10px] text-slate-400">
            <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
            {d.name}
          </span>
        ))}
      </div>
    </GlassCard>
  );
}
