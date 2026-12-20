ALTER TABLE "users" ADD COLUMN "order_window_start" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "order_attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_order_attempts_check" CHECK ("users"."order_attempts" BETWEEN 0 AND 15);