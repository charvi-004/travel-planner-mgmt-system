import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { expenseSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function PATCH(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const existing = await prisma.expense.findFirst({
    where: { id: params.id, userId: user.id },
  });
  if (!existing) return jsonError("Expense not found", 404);

  try {
    const body = await request.json();
    const parsed = expenseSchema.partial().omit({ tripId: true }).safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.flatten());
    }

    const data = { ...parsed.data };
    if (data.expenseDate) data.expenseDate = new Date(data.expenseDate);

    const expense = await prisma.expense.update({
      where: { id: params.id },
      data,
    });

    const trip = await prisma.trip.findUnique({ where: { id: existing.tripId } });
    return jsonOk({ expense, trip });
  } catch (error) {
    return jsonError("Failed to update expense", 500);
  }
}

export async function DELETE(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const existing = await prisma.expense.findFirst({
    where: { id: params.id, userId: user.id },
  });
  if (!existing) return jsonError("Expense not found", 404);

  await prisma.expense.delete({ where: { id: params.id } });
  const trip = await prisma.trip.findUnique({ where: { id: existing.tripId } });
  return jsonOk({ deleted: true, trip });
}
