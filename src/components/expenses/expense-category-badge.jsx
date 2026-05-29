"use client";

import { cn } from "@/lib/utils";
import { getCategoryMeta } from "@/lib/expense-categories";

export function ExpenseCategoryBadge({ category, size = "md", showLabel = true }) {
  const meta = getCategoryMeta(category);
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        meta.bg,
        meta.border,
        meta.text,
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      )}
    >
      <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
      {showLabel && <span>{meta.label}</span>}
    </span>
  );
}
