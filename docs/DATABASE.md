# Database Design — VoyageVault

## Normalization (3NF)

| Table | Purpose | Key relationships |
|-------|---------|-------------------|
| `users` | Authentication identity | 1:N → trips, expenses |
| `trips` | Travel plans per user | N:1 user; 1:N destinations, expenses, etc. |
| `expenses` | Atomic spending records | N:1 trip, user (userId avoids trip-only joins for user analytics) |
| `destinations` | Locations within a trip | N:1 trip |
| `activities` | Scheduled events | N:1 trip; optional N:1 destination, itinerary |
| `itineraries` | Day-by-day structure | N:1 trip |
| `hotels` | Accommodation | N:1 trip; optional destination |
| `transportations` | Flights, trains, etc. | N:1 trip |

No repeating groups; category enums and status enums are lookup-style scalars. Expense totals on `trips` are **controlled denormalization** maintained by triggers for read performance.

## Indexes

Defined in `prisma/schema.prisma`:

- Trip search: `title`, `userId`, `status`, `startDate`
- Destination search: `name`, `country+city`
- Expense filtering: `tripId`, `userId`, `category`, `expenseDate`

## SQL Joins

Implemented in `src/lib/queries.js` and documented in `prisma/sql/queries-examples.sql`:

- **INNER JOIN** — user trips, expense analytics, destination↔activity
- **LEFT JOIN** — trips with zero expenses, category breakdowns

## Subqueries

- Trips above average budget
- Highest / above-average spending trips
- Recent high-spend trips (90-day window)

## Triggers

File: `prisma/sql/triggers.sql`

1. `update_trip_expense_totals` — on expense INSERT/UPDATE/DELETE
2. `update_trip_remaining_on_budget_change` — on trip budget UPDATE
3. `log_trip_deletion` — BEFORE DELETE on trips

Apply after migrate:

```bash
psql $DATABASE_URL -f prisma/sql/triggers.sql
# or POST /api/setup/triggers with header x-setup-secret
```
