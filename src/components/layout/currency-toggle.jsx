"use client";

import { IndianRupee, DollarSign } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";
import { cn } from "@/lib/utils";

export function CurrencyToggle({ className, compact = false }) {
  const { currency, setCurrency, rate } = useCurrency();

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {!compact && (
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Display as
        </p>
      )}
      <div className="flex rounded-xl border border-white/10 bg-black/20 p-1">
        <button
          type="button"
          onClick={() => setCurrency("INR")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition-all",
            currency === "INR"
              ? "bg-emerald-500 text-white shadow-md"
              : "text-slate-500 hover:text-white"
          )}
        >
          <IndianRupee className="h-3.5 w-3.5" />
          INR
        </button>
        <button
          type="button"
          onClick={() => setCurrency("USD")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition-all",
            currency === "USD"
              ? "bg-sky-500 text-white shadow-md"
              : "text-slate-500 hover:text-white"
          )}
        >
          <DollarSign className="h-3.5 w-3.5" />
          USD
        </button>
      </div>
      {!compact && currency === "USD" && (
        <p className="text-[10px] text-slate-600">1 USD ≈ ₹{rate.toLocaleString("en-IN")}</p>
      )}
    </div>
  );
}
