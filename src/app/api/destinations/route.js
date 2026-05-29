import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { destinationSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

async function assertTripOwnership(tripId, userId) {
  return prisma.trip.findFirst({ where: { id: tripId, userId } });
}

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const tripId = new URL(request.url).searchParams.get("tripId");
  if (!tripId) return jsonError("tripId is required", 400);

  const trip = await assertTripOwnership(tripId, user.id);
  if (!trip) return jsonError("Trip not found", 404);

  const search = new URL(request.url).searchParams.get("search");
  const destinations = await prisma.destination.findMany({
    where: {
      tripId,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { city: { contains: search, mode: "insensitive" } },
              { country: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { orderIndex: "asc" },
    include: { _count: { select: { activities: true } } },
  });

  return jsonOk({ destinations });
}

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = destinationSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.flatten());
    }

    const trip = await assertTripOwnership(parsed.data.tripId, user.id);
    if (!trip) return jsonError("Trip not found", 404);

    const destination = await prisma.destination.create({
      data: {
        tripId: parsed.data.tripId,
        name: parsed.data.name,
        country: parsed.data.country,
        city: parsed.data.city,
        description: parsed.data.description || null,
        arrivalDate: parsed.data.arrivalDate ? new Date(parsed.data.arrivalDate) : null,
        departureDate: parsed.data.departureDate
          ? new Date(parsed.data.departureDate)
          : null,
        orderIndex: parsed.data.orderIndex ?? 0,
      },
    });

    return jsonOk({ destination }, 201);
  } catch (error) {
    return jsonError("Failed to create destination", 500);
  }
}
