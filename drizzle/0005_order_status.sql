ALTER TABLE "orders"
  DROP CONSTRAINT "orders_status_check",
  ADD CONSTRAINT "orders_status_check" CHECK ("orders"."status" IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'));
