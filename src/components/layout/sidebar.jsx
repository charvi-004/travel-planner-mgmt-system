"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  Map,
  Wallet,
  CalendarDays,
  Sparkles,
  LogOut,
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CurrencyToggle } from "@/components/layout/currency-toggle";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Wallet, highlight: true },
  { href: "/trips", label: "Trips", icon: Map },
  { href: "/itinerary", label: "Itinerary", icon: CalendarDays },
  { href: "/ai", label: "AI Tips", icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="relative z-20 hidden lg:flex w-[260px] flex-col border-r border-white/[0.06] bg-[var(--surface)]/50 backdrop-blur-xl">
      <div className="flex items-center gap-3 p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-glow">
          <Compass className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-display text-lg font-bold text-white">VoyageVault</p>
          <p className="text-[11px] text-emerald-400/80 font-medium">Expense-first travel</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-white shadow-sm ring-1 ring-emerald-500/20"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white",
                item.highlight && !active && "ring-1 ring-emerald-500/10"
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px]",
                  active ? "text-emerald-400" : item.highlight ? "text-emerald-500/70" : ""
                )}
              />
              {item.label}
              {item.highlight && !active && (
                <span className="ml-auto text-[9px] uppercase tracking-wider text-emerald-500/60">
                  Track
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.06] p-4 space-y-4">
        <CurrencyToggle />
        <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06]">
          <p className="truncate text-sm font-semibold text-white">
            {session?.user?.name || "Traveler"}
          </p>
          <p className="truncate text-xs text-slate-500">{session?.user?.email}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
