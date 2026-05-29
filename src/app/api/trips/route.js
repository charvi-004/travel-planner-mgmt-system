import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { tripSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";
import { getUserTripsWithJoin } from "@/lib/queries";

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status");
  const useJoin = searchParams.get("join") === "true";

  if (useJoin) {
    const trips = await getUserTripsWithJoin(user.id);
    return jsonOk({ trips, page, limit });
  }

  const where = {
    userId: user.id,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [trips, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      orderBy: { startDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: { select: { expenses: true, destinations: true } },
      },
    }),
    prisma.trip.count({ where }),
  ]);

  return jsonOk({
    trips,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = tripSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.flatten());
    }

    const { title, description, startDate, endDate, budget, status, coverImage } =
      parsed.data;

    const trip = await prisma.trip.create({
      data: {
        userId: user.id,
        title,
        description: description || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        budget,
        remainingBudget: budget,
        status: status || "PLANNED",
        coverImage: coverImage || null,
      },
    });

    return jsonOk({ trip }, 201);
  } catch (error) {
    console.error("Create trip error:", error);
    return jsonError("Failed to create trip", 500);
  }
}
