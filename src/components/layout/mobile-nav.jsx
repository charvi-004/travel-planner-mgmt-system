"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Map, Wallet, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
  { href: "/expenses", icon: Wallet, label: "Spend" },
  { href: "/trips", icon: Map, label: "Trips" },
  { href: "/ai", icon: Sparkles, label: "AI" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-[var(--surface)]/95 backdrop-blur-xl safe-area-pb">
      <div className="flex justify-around items-center py-2 px-2">
        {items.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href);
          const isExpenses = href === "/expenses";
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-4 py-2 min-w-[64px] transition-all",
                active
                  ? isExpenses
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "text-white bg-white/5"
                  : "text-slate-500"
              )}
            >
              <Icon className={cn("h-5 w-5", active && isExpenses && "drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]")} />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
