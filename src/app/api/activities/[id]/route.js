import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { activitySchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function DELETE(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const activity = await prisma.activity.findFirst({
    where: { id: params.id, trip: { userId: user.id } },
  });
  if (!activity) return jsonError("Not found", 404);

  await prisma.activity.delete({ where: { id: params.id } });
  return jsonOk({ deleted: true });
}

export async function PATCH(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const activity = await prisma.activity.findFirst({
    where: { id: params.id, trip: { userId: user.id } },
  });
  if (!activity) return jsonError("Not found", 404);

  const body = await request.json();
  const parsed = activitySchema.partial().omit({ tripId: true }).safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400, parsed.error.flatten());

  const data = { ...parsed.data };
  if (data.scheduledAt) data.scheduledAt = new Date(data.scheduledAt);

  const updated = await prisma.activity.update({ where: { id: params.id }, data });
  return jsonOk({ activity: updated });
}
