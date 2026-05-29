import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { itinerarySchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const tripId = new URL(request.url).searchParams.get("tripId");
  if (!tripId) return jsonError("tripId is required", 400);

  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id } });
  if (!trip) return jsonError("Trip not found", 404);

  const itineraries = await prisma.itinerary.findMany({
    where: { tripId },
    orderBy: { dayNumber: "asc" },
    include: {
      activities: { orderBy: { scheduledAt: "asc" } },
    },
  });

  return jsonOk({ itineraries });
}

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await request.json();
  const parsed = itinerarySchema.safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400, parsed.error.flatten());

  const trip = await prisma.trip.findFirst({
    where: { id: parsed.data.tripId, userId: user.id },
  });
  if (!trip) return jsonError("Trip not found", 404);

  const itinerary = await prisma.itinerary.create({
    data: {
      tripId: parsed.data.tripId,
      dayNumber: parsed.data.dayNumber,
      date: new Date(parsed.data.date),
      title: parsed.data.title,
      notes: parsed.data.notes || null,
    },
  });

  return jsonOk({ itinerary }, 201);
}
