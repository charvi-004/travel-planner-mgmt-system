import { requireUser } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import {
  getDashboardStats,
  getExpenseAnalyticsByCategory,
  getTripExpenseSummaries,
  getTripsAboveAverageBudget,
  getHighestSpendingTrips,
  getRecentHighSpendTrips,
  getMonthlyExpenseTrend,
} from "@/lib/queries";

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const type = new URL(request.url).searchParams.get("type") || "overview";

  switch (type) {
    case "overview": {
      const [stats, categories, monthly, upcoming] = await Promise.all([
        getDashboardStats(user.id),
        getExpenseAnalyticsByCategory(user.id),
        getMonthlyExpenseTrend(user.id),
        getTripExpenseSummaries(user.id),
      ]);
      return jsonOk({ stats, categories, monthly, trips: upcoming });
    }
    case "above-avg-budget": {
      const trips = await getTripsAboveAverageBudget(user.id);
      return jsonOk({ trips });
    }
    case "highest-spending": {
      const trips = await getHighestSpendingTrips(user.id);
      return jsonOk({ trips });
    }
    case "recent-high-spend": {
      const trips = await getRecentHighSpendTrips(user.id);
      return jsonOk({ trips });
    }
    case "categories": {
      const categories = await getExpenseAnalyticsByCategory(user.id);
      return jsonOk({ categories });
    }
    default:
      return jsonError("Unknown analytics type", 400);
  }
}
