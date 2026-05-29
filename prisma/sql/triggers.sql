-- PostgreSQL triggers for Travel Planner
-- Run after migrations: psql $DATABASE_URL -f prisma/sql/triggers.sql

-- Function: recalculate trip expense totals and remaining budget
CREATE OR REPLACE FUNCTION update_trip_expense_totals()
RETURNS TRIGGER AS $$
DECLARE
  target_trip_id TEXT;
  new_total NUMERIC(12, 2);
  trip_budget NUMERIC(12, 2);
BEGIN
  IF TG_OP = 'DELETE' THEN
    target_trip_id := OLD.trip_id;
  ELSE
    target_trip_id := NEW.trip_id;
  END IF;

  SELECT COALESCE(SUM(amount), 0) INTO new_total
  FROM expenses
  WHERE trip_id = target_trip_id;

  SELECT budget INTO trip_budget FROM trips WHERE id = target_trip_id;

  UPDATE trips
  SET
    total_expense = new_total,
    remaining_budget = trip_budget - new_total,
    updated_at = NOW()
  WHERE id = target_trip_id;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_expense_totals_insert ON expenses;
CREATE TRIGGER trg_expense_totals_insert
  AFTER INSERT ON expenses
  FOR EACH ROW
  EXECUTE PROCEDURE update_trip_expense_totals();

DROP TRIGGER IF EXISTS trg_expense_totals_update ON expenses;
CREATE TRIGGER trg_expense_totals_update
  AFTER UPDATE OF amount, trip_id ON expenses
  FOR EACH ROW
  EXECUTE PROCEDURE update_trip_expense_totals();

DROP TRIGGER IF EXISTS trg_expense_totals_delete ON expenses;
CREATE TRIGGER trg_expense_totals_delete
  AFTER DELETE ON expenses
  FOR EACH ROW
  EXECUTE PROCEDURE update_trip_expense_totals();

-- Function: sync remaining budget when trip budget changes
CREATE OR REPLACE FUNCTION update_trip_remaining_on_budget_change()
RETURNS TRIGGER AS $$
BEGIN
  NEW.remaining_budget := NEW.budget - NEW.total_expense;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_trip_budget_update ON trips;
CREATE TRIGGER trg_trip_budget_update
  BEFORE UPDATE OF budget ON trips
  FOR EACH ROW
  EXECUTE PROCEDURE update_trip_remaining_on_budget_change();

-- Cascade cleanup audit log (optional housekeeping for deleted trips)
CREATE OR REPLACE FUNCTION log_trip_deletion()
RETURNS TRIGGER AS $$
BEGIN
  -- Ensures child rows are removed via FK; this trigger documents cascade behavior
  RAISE NOTICE 'Trip deleted: % — related records cascade via foreign keys', OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_trip_delete_cascade ON trips;
CREATE TRIGGER trg_trip_delete_cascade
  BEFORE DELETE ON trips
  FOR EACH ROW
  EXECUTE PROCEDURE log_trip_deletion();
