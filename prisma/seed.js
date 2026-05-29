const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@voyagevault.app" },
    update: {},
    create: {
      email: "demo@voyagevault.app",
      password,
      name: "Demo Traveler",
    },
  });

  const trip = await prisma.trip.upsert({
    where: { id: "seed-trip-tokyo" },
    update: {},
    create: {
      id: "seed-trip-tokyo",
      userId: user.id,
      title: "Tokyo Spring Adventure",
      description: "Explore temples, food markets, and modern districts.",
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-06-10"),
      budget: 300000,
      remainingBudget: 300000,
      status: "PLANNED",
    },
  });

  await prisma.destination.deleteMany({ where: { tripId: trip.id } });
  await prisma.activity.deleteMany({ where: { tripId: trip.id } });
  await prisma.itinerary.deleteMany({ where: { tripId: trip.id } });
  await prisma.expense.deleteMany({ where: { tripId: trip.id } });

  const destination = await prisma.destination.create({
    data: {
      tripId: trip.id,
      name: "Shibuya District",
      country: "Japan",
      city: "Tokyo",
      orderIndex: 1,
    },
  });

  await prisma.itinerary.create({
    data: {
      tripId: trip.id,
      dayNumber: 1,
      date: new Date("2026-06-01"),
      title: "Arrival & Exploration",
      notes: "Check in and explore local area",
    },
  });

  await prisma.activity.create({
    data: {
      tripId: trip.id,
      destinationId: destination.id,
      title: "Shibuya Crossing & dinner",
      scheduledAt: new Date("2026-06-01T18:00:00"),
      cost: 3500,
      location: "Shibuya Station",
    },
  });

  await prisma.expense.createMany({
    data: [
      {
        tripId: trip.id,
        userId: user.id,
        category: "FOOD",
        amount: 850,
        description: "Ramen lunch",
      },
      {
        tripId: trip.id,
        userId: user.id,
        category: "TRANSPORT",
        amount: 1200,
        description: "Airport train",
      },
    ],
  });

  await prisma.trip.update({
    where: { id: trip.id },
    data: {
      totalExpense: 2050,
      remainingBudget: 297950,
    },
  });

  console.log("Seed complete:");
  console.log("  Email: demo@voyagevault.app");
  console.log("  Password: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
