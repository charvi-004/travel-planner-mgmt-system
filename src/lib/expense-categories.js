import {
  Utensils,
  Car,
  Hotel,
  Ticket,
  ShoppingBag,
  CircleDot,
} from "lucide-react";

export const EXPENSE_CATEGORIES = {
  FOOD: {
    label: "Food & Dining",
    icon: Utensils,
    color: "amber",
    bg: "bg-amber-500/15",
    text: "text-amber-400",
    border: "border-amber-500/30",
    dot: "bg-amber-400",
  },
  TRANSPORT: {
    label: "Transport",
    icon: Car,
    color: "sky",
    bg: "bg-sky-500/15",
    text: "text-sky-400",
    border: "border-sky-500/30",
    dot: "bg-sky-400",
  },
  ACCOMMODATION: {
    label: "Stay",
    icon: Hotel,
    color: "violet",
    bg: "bg-violet-500/15",
    text: "text-violet-400",
    border: "border-violet-500/30",
    dot: "bg-violet-400",
  },
  ACTIVITIES: {
    label: "Activities",
    icon: Ticket,
    color: "emerald",
    bg: "bg-emerald-500/15",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
    dot: "bg-emerald-400",
  },
  SHOPPING: {
    label: "Shopping",
    icon: ShoppingBag,
    color: "pink",
    bg: "bg-pink-500/15",
    text: "text-pink-400",
    border: "border-pink-500/30",
    dot: "bg-pink-400",
  },
  OTHER: {
    label: "Other",
    icon: CircleDot,
    color: "slate",
    bg: "bg-slate-500/15",
    text: "text-slate-400",
    border: "border-slate-500/30",
    dot: "bg-slate-400",
  },
};

export const CATEGORY_KEYS = Object.keys(EXPENSE_CATEGORIES);

export function getCategoryMeta(category) {
  return EXPENSE_CATEGORIES[category] || EXPENSE_CATEGORIES.OTHER;
}
