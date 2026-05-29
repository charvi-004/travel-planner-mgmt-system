"use client";

import { Sidebar } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { CurrencyToggle } from "./currency-toggle";

export function DashboardShell({ children, title, subtitle, actions }) {
  return (
    <div className="flex min-h-screen app-bg">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-emerald-500/8 blur-3xl animate-pulse-soft" />
        <div className="absolute -right-32 bottom-32 h-80 w-80 rounded-full bg-sky-500/8 blur-3xl animate-pulse-soft" />
      </div>

      <Sidebar />
      <div className="relative flex flex-1 flex-col pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[var(--background)]/80 backdrop-blur-xl px-4 py-4 md:px-8 md:py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {title && (
                <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-slate-400 max-w-xl">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {actions}
              <CurrencyToggle compact className="sm:min-w-[170px]" />
            </div>
          </div>
        </header>
        <main className="relative flex-1 px-4 py-6 md:px-8 md:py-8 overflow-auto">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
