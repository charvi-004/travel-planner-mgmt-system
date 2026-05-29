import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { tripSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";
import { getDestinationActivityMap } from "@/lib/queries";

async function getOwnedTrip(id, userId) {
  return prisma.trip.findFirst({
    where: { id, userId },
  });
}

export async function GET(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const trip = await prisma.trip.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      destinations: { orderBy: { orderIndex: "asc" } },
      expenses: { orderBy: { expenseDate: "desc" }, take: 20 },
      itineraries: { orderBy: { dayNumber: "asc" } },
      activities: { orderBy: { scheduledAt: "asc" } },
      hotels: true,
      transportations: { orderBy: { departureAt: "asc" } },
      _count: { select: { expenses: true, destinations: true, activities: true } },
    },
  });

  if (!trip) return jsonError("Trip not found", 404);

  const { searchParams } = new URL(request.url);
  let activityMap = null;
  if (searchParams.get("activityMap") === "true") {
    activityMap = await getDestinationActivityMap(params.id);
  }

  return jsonOk({ trip, activityMap });
}

export async function PATCH(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const existing = await getOwnedTrip(params.id, user.id);
  if (!existing) return jsonError("Trip not found", 404);

  try {
    const body = await request.json();
    const parsed = tripSchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.flatten());
    }

    const data = { ...parsed.data };
    if (data.startDate) data.startDate = new Date(data.startDate);
    if (data.endDate) data.endDate = new Date(data.endDate);
    if (data.budget !== undefined) {
      data.remainingBudget =
        Number(data.budget) - Number(existing.totalExpense);
    }

    const trip = await prisma.trip.update({
      where: { id: params.id },
      data,
    });

    return jsonOk({ trip });
  } catch (error) {
    console.error("Update trip error:", error);
    return jsonError("Failed to update trip", 500);
  }
}

export async function DELETE(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const existing = await getOwnedTrip(params.id, user.id);
  if (!existing) return jsonError("Trip not found", 404);

  await prisma.trip.delete({ where: { id: params.id } });
  return jsonOk({ deleted: true });
}
