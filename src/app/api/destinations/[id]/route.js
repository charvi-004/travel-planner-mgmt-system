import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { destinationSchema } from "@/lib/validations";
import { jsonOk, jsonError } from "@/lib/api-response";

export async function PATCH(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const dest = await prisma.destination.findFirst({
    where: { id: params.id, trip: { userId: user.id } },
  });
  if (!dest) return jsonError("Not found", 404);

  const body = await request.json();
  const parsed = destinationSchema.partial().omit({ tripId: true }).safeParse(body);
  if (!parsed.success) return jsonError("Validation failed", 400, parsed.error.flatten());

  const data = { ...parsed.data };
  if (data.arrivalDate) data.arrivalDate = new Date(data.arrivalDate);
  if (data.departureDate) data.departureDate = new Date(data.departureDate);

  const destination = await prisma.destination.update({
    where: { id: params.id },
    data,
  });
  return jsonOk({ destination });
}

export async function DELETE(request, { params }) {
  const user = await requireUser();
  if (!user) return jsonError("Unauthorized", 401);

  const dest = await prisma.destination.findFirst({
    where: { id: params.id, trip: { userId: user.id } },
  });
  if (!dest) return jsonError("Not found", 404);

  await prisma.destination.delete({ where: { id: params.id } });
  return jsonOk({ deleted: true });
}
