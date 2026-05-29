import { prisma } from "./prisma";

/**
 * Raw SQL demonstrating INNER JOIN — user trips with summaries
 */
export async function getUserTripsWithJoin(userId) {
  return prisma.$queryRaw`
    SELECT
      t.id,
      t.title,
      t.description,
      t.start_date AS "startDate",
      t.end_date AS "endDate",
      t.budget,
      t.total_expense AS "totalExpense",
      t.remaining_budget AS "remainingBudget",
      t.status,
      t.cover_image AS "coverImage",
      t.created_at AS "createdAt",
      u.name AS "userName",
      u.email AS "userEmail",
      COALESCE(COUNT(e.id), 0)::int AS "expenseCount"
    FROM trips t
    INNER JOIN users u ON u.id = t.user_id
    LEFT JOIN expenses e ON e.trip_id = t.id
    WHERE t.user_id = ${userId}
    GROUP BY t.id, u.name, u.email
    ORDER BY t.start_date DESC
  `;
}

/**
 * LEFT JOIN — trip expense summaries for dashboard
 */
export async function getTripExpenseSummaries(userId) {
  return prisma.$queryRaw`
    SELECT
      t.id,
      t.title,
      t.budget::float AS budget,
      t.total_expense::float AS "totalExpense",
      t.remaining_budget::float AS "remainingBudget",
      t.status,
      COALESCE(COUNT(e.id), 0)::int AS "expenseCount",
      COALESCE(SUM(e.amount), 0)::float AS "calculatedSum"
    FROM trips t
    LEFT JOIN expenses e ON e.trip_id = t.id
    WHERE t.user_id = ${userId}
    GROUP BY t.id, t.title, t.budget, t.total_expense, t.remaining_budget, t.status
    ORDER BY t.total_expense DESC
  `;
}

/**
 * INNER JOIN — destination activity mapping
 */
export async function getDestinationActivityMap(tripId) {
  return prisma.$queryRaw`
    SELECT
      d.id AS "destinationId",
      d.name AS "destinationName",
      d.city,
      d.country,
      d.order_index AS "orderIndex",
      a.id AS "activityId",
      a.title AS "activityTitle",
      a.scheduled_at AS "scheduledAt",
      a.cost::float AS cost,
      a.location
    FROM destinations d
    LEFT JOIN activities a ON a.destination_id = d.id
    WHERE d.trip_id = ${tripId}
    ORDER BY d.order_index ASC, a.scheduled_at ASC NULLS LAST
  `;
}

/**
 * Dashboard analytics — category breakdown (JOIN + GROUP BY)
 */
export async function getExpenseAnalyticsByCategory(userId) {
  return prisma.$queryRaw`
    SELECT
      e.category,
      SUM(e.amount)::float AS total,
      COUNT(e.id)::int AS count
    FROM expenses e
    INNER JOIN trips t ON t.id = e.trip_id
    WHERE t.user_id = ${userId}
    GROUP BY e.category
    ORDER BY total DESC
  `;
}

/**
 * SUBQUERY — trips above user's average budget
 */
export async function getTripsAboveAverageBudget(userId) {
  return prisma.$queryRaw`
    SELECT
      id, title, budget::float AS budget,
      total_expense::float AS "totalExpense",
      remaining_budget::float AS "remainingBudget",
      status,
      start_date AS "startDate",
      end_date AS "endDate"
    FROM trips
    WHERE user_id = ${userId}
      AND budget > (
        SELECT COALESCE(AVG(budget), 0)
        FROM trips
        WHERE user_id = ${userId}
      )
    ORDER BY budget DESC
  `;
}

/**
 * SUBQUERY — highest spending trips
 */
export async function getHighestSpendingTrips(userId, limit = 5) {
  return prisma.$queryRaw`
    SELECT
      id, title,
      total_expense::float AS "totalExpense",
      budget::float AS budget,
      remaining_budget::float AS "remainingBudget",
      status
    FROM trips
    WHERE user_id = ${userId}
      AND total_expense >= (
        SELECT COALESCE(AVG(total_expense), 0)
        FROM trips
        WHERE user_id = ${userId}
      )
    ORDER BY total_expense DESC
    LIMIT ${limit}
  `;
}

/**
 * SUBQUERY — recent trips with above-average spend (last 90 days)
 */
export async function getRecentHighSpendTrips(userId) {
  return prisma.$queryRaw`
    SELECT
      id, title,
      start_date AS "startDate",
      end_date AS "endDate",
      total_expense::float AS "totalExpense",
      budget::float AS budget
    FROM trips
    WHERE user_id = ${userId}
      AND start_date >= NOW() - INTERVAL '90 days'
      AND total_expense > (
        SELECT COALESCE(AVG(total_expense), 0)
        FROM trips
        WHERE user_id = ${userId}
      )
    ORDER BY total_expense DESC
  `;
}

/**
 * Dashboard stats aggregate
 */
export async function getDashboardStats(userId) {
  const [stats] = await prisma.$queryRaw`
    SELECT
      (SELECT COUNT(*)::int FROM trips WHERE user_id = ${userId}) AS "totalTrips",
      (SELECT COUNT(*)::int FROM trips WHERE user_id = ${userId} AND status = 'ACTIVE') AS "activeTrips",
      (SELECT COUNT(*)::int FROM trips WHERE user_id = ${userId} AND start_date > NOW()) AS "upcomingTrips",
      (SELECT COALESCE(SUM(total_expense), 0)::float FROM trips WHERE user_id = ${userId}) AS "totalSpent",
      (SELECT COALESCE(SUM(budget), 0)::float FROM trips WHERE user_id = ${userId}) AS "totalBudget",
      (SELECT COALESCE(SUM(remaining_budget), 0)::float FROM trips WHERE user_id = ${userId}) AS "totalRemaining"
  `;
  return stats;
}

/**
 * Monthly expense trend for charts
 */
export async function getMonthlyExpenseTrend(userId, months = 6) {
  return prisma.$queryRaw`
    SELECT
      TO_CHAR(e.expense_date, 'YYYY-MM') AS month,
      SUM(e.amount)::float AS total,
      COUNT(e.id)::int AS count
    FROM expenses e
    INNER JOIN trips t ON t.id = e.trip_id
    WHERE t.user_id = ${userId}
      AND e.expense_date >= NOW() - (${months} || ' months')::interval
    GROUP BY TO_CHAR(e.expense_date, 'YYYY-MM')
    ORDER BY month ASC
  `;
}
