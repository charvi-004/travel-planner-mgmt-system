import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { activitySchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const tripId = new URL(request.url).searchParams.get("tripId");
  if (!tripId) return jsonError("tripId is required", 400);

  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId: user.id } });
  if (!trip) return jsonError("Trip not found", 404);

  const activities = await prisma.activity.findMany({
    where: { tripId },
    orderBy: { scheduledAt: "asc" },
    include: { destination: { select: { name: true, city: true } } },
  });

  return jsonOk({ activities });
}

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = await request.json();
  const parsed = activitySchema.safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400, parsed.error.flatten());

  const trip = await prisma.trip.findFirst({
    where: { id: parsed.data.tripId, userId: user.id },
  });
  if (!trip) return jsonError("Trip not found", 404);

  const activity = await prisma.activity.create({
    data: {
      tripId: parsed.data.tripId,
      destinationId: parsed.data.destinationId || null,
      itineraryId: parsed.data.itineraryId || null,
      title: parsed.data.title,
      description: parsed.data.description || null,
      scheduledAt: new Date(parsed.data.scheduledAt),
      durationMins: parsed.data.durationMins ?? null,
      cost: parsed.data.cost ?? 0,
      location: parsed.data.location || null,
    },
  });

  return jsonOk({ activity }, 201);
}
