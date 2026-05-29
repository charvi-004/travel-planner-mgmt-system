import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { expenseSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function GET(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10)));
  const tripId = searchParams.get("tripId");
  const category = searchParams.get("category");

  const where = {
    userId: user.id,
    ...(tripId ? { tripId } : {}),
    ...(category ? { category } : {}),
  };

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { expenseDate: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { trip: { select: { id: true, title: true } } },
    }),
    prisma.expense.count({ where }),
  ]);

  return jsonOk({
    expenses,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function POST(request) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.flatten());
    }

    const trip = await prisma.trip.findFirst({
      where: { id: parsed.data.tripId, userId: user.id },
    });
    if (!trip) return jsonError("Trip not found", 404);

    const expense = await prisma.expense.create({
      data: {
        tripId: parsed.data.tripId,
        userId: user.id,
        category: parsed.data.category,
        amount: parsed.data.amount,
        description: parsed.data.description || null,
        expenseDate: parsed.data.expenseDate
          ? new Date(parsed.data.expenseDate)
          : new Date(),
      },
    });

    const updatedTrip = await prisma.trip.findUnique({
      where: { id: parsed.data.tripId },
    });

    return jsonOk({ expense, trip: updatedTrip }, 201);
  } catch (error) {
    console.error("Create expense error:", error);
    return jsonError("Failed to create expense", 500);
  }
}
