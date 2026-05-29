"use client";

import { cn } from "@/lib/utils";
import { CATEGORY_KEYS, getCategoryMeta } from "@/lib/expense-categories";

export function CategoryFilter({ value, onChange, counts = {} }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      <button
        type="button"
        onClick={() => onChange("")}
        className={cn(
          "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all",
          !value
            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
            : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
        )}
      >
        All
        {counts.all != null && (
          <span className="ml-1.5 opacity-70">({counts.all})</span>
        )}
      </button>
      {CATEGORY_KEYS.map((key) => {
        const meta = getCategoryMeta(key);
        const Icon = meta.icon;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={cn(
              "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all",
              active
                ? cn(meta.bg, meta.border, meta.text, "ring-1 ring-white/10")
                : "border-transparent bg-white/5 text-slate-400 hover:bg-white/10"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {meta.label.split(" ")[0]}
            {counts[key] != null && counts[key] > 0 && (
              <span className="opacity-70">({counts[key]})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
