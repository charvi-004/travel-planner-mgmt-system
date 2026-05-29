-- ============================================================
-- SQL JOIN EXAMPLES — Travel Planner DBMS Demo
-- ============================================================

-- INNER JOIN: fetch user trips with expense summary
SELECT
  u.id AS user_id,
  u.name,
  u.email,
  t.id AS trip_id,
  t.title,
  t.budget,
  t.total_expense,
  t.remaining_budget,
  t.status
FROM users u
INNER JOIN trips t ON t.user_id = u.id
WHERE u.id = $1
ORDER BY t.start_date DESC;

-- LEFT JOIN: trip expense summaries including trips with zero expenses
SELECT
  t.id,
  t.title,
  t.budget,
  t.total_expense,
  COALESCE(COUNT(e.id), 0) AS expense_count,
  COALESCE(SUM(e.amount), 0) AS calculated_sum
FROM trips t
LEFT JOIN expenses e ON e.trip_id = t.id
WHERE t.user_id = $1
GROUP BY t.id, t.title, t.budget, t.total_expense;

-- INNER JOIN: destination–activity mapping for itinerary
SELECT
  d.id AS destination_id,
  d.name AS destination_name,
  d.city,
  d.country,
  a.id AS activity_id,
  a.title AS activity_title,
  a.scheduled_at,
  a.cost
FROM destinations d
INNER JOIN activities a ON a.destination_id = d.id
WHERE d.trip_id = $1
ORDER BY d.order_index, a.scheduled_at;

-- LEFT JOIN: dashboard analytics — category breakdown per trip
SELECT
  t.title,
  e.category,
  SUM(e.amount) AS category_total
FROM trips t
LEFT JOIN expenses e ON e.trip_id = t.id
WHERE t.user_id = $1
GROUP BY t.id, t.title, e.category
ORDER BY t.title, category_total DESC NULLS LAST;

-- ============================================================
-- SQL SUBQUERY EXAMPLES
-- ============================================================

-- Trips with budget above the user's average trip budget
SELECT *
FROM trips t
WHERE t.user_id = $1
  AND t.budget > (
    SELECT AVG(budget)
    FROM trips
    WHERE user_id = $1
  );

-- Highest spending trips (top 5 by total expense)
SELECT *
FROM trips
WHERE user_id = $1
  AND total_expense = (
    SELECT MAX(total_expense)
    FROM trips
    WHERE user_id = $1
  );

-- Users with maximum total expenses (admin/analytics demo)
SELECT u.id, u.name, u.email,
  (SELECT COALESCE(SUM(e.amount), 0)
   FROM expenses e
   WHERE e.user_id = u.id) AS lifetime_spending
FROM users u
WHERE (
  SELECT COALESCE(SUM(e.amount), 0)
  FROM expenses e
  WHERE e.user_id = u.id
) = (
  SELECT MAX(sub.total)
  FROM (
    SELECT COALESCE(SUM(amount), 0) AS total
    FROM expenses
    GROUP BY user_id
  ) sub
);

-- Recent trip analytics: trips started in last 90 days with above-average spend
SELECT t.*
FROM trips t
WHERE t.user_id = $1
  AND t.start_date >= NOW() - INTERVAL '90 days'
  AND t.total_expense > (
    SELECT AVG(total_expense)
    FROM trips
    WHERE user_id = $1
  )
ORDER BY t.total_expense DESC;

-- Expenses above trip average for a specific trip
SELECT e.*
FROM expenses e
WHERE e.trip_id = $1
  AND e.amount > (
    SELECT AVG(amount)
    FROM expenses
    WHERE trip_id = $1
  );
