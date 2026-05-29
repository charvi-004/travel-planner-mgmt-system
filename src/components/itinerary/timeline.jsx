"use client";

import { motion } from "framer-motion";
import { Clock, MapPin } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";
import { useCurrency } from "@/contexts/currency-context";

export function ItineraryTimeline({ itineraries, activities }) {
  const { formatAmount } = useCurrency();
  const days = itineraries?.length
    ? itineraries
    : [{ dayNumber: 1, title: "Your itinerary", date: new Date(), activities: activities || [] }];

  return (
    <div className="relative space-y-8 before:absolute before:left-4 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-gradient-to-b before:from-cyan-500/50 before:to-violet-500/20">
      {days.map((day, i) => (
        <motion.div
          key={day.id || i}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="relative pl-12"
        >
          <div className="absolute left-2 top-1 h-5 w-5 rounded-full border-2 border-cyan-400 bg-slate-950 shadow shadow-cyan-500/40" />
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-white">
                Day {day.dayNumber}: {day.title}
              </h3>
              <span className="text-xs text-slate-500">{formatDate(day.date)}</span>
            </div>
            {day.notes && <p className="mt-2 text-sm text-slate-400">{day.notes}</p>}
            <div className="mt-4 space-y-3">
              {(day.activities || []).map((act) => (
                <div
                  key={act.id}
                  className="flex gap-3 rounded-xl border border-white/5 bg-slate-900/50 p-3"
                >
                  <Clock className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-sm">{act.title}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(act.scheduledAt)}</p>
                    {act.location && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {act.location}
                      </p>
                    )}
                  </div>
                  {Number(act.cost) > 0 && (
                    <span className="text-xs text-violet-300">{formatAmount(act.cost)}</span>
                  )}
                </div>
              ))}
              {!day.activities?.length && (
                <p className="text-sm text-slate-500">No activities scheduled.</p>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
