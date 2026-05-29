import { requireUser } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api-response";
import {
  suggestItinerary,
  recommendDestinations,
  estimateBudget,
} from "@/lib/ai";

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case "itinerary": {
        const result = await suggestItinerary(params);
        return jsonOk(result);
      }
      case "destinations": {
        const result = await recommendDestinations(params);
        return jsonOk(result);
      }
      case "budget": {
        const result = await estimateBudget(params);
        return jsonOk(result);
      }
      default:
        return jsonError("Invalid action. Use: itinerary, destinations, budget", 400);
    }
  } catch (error) {
    console.error("AI route error:", error);
    return jsonError("AI request failed", 500);
  }
}
