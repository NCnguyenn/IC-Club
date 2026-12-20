CREATE TABLE "messages" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "messages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"ticket_id" integer NOT NULL,
	"author_id" uuid NOT NULL,
	"role_code" text NOT NULL,
	"staff" boolean NOT NULL,
	"request_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	CONSTRAINT "messages_staff_check" CHECK (NOT "messages"."staff" OR "messages"."role_code" IN ('ADMIN', 'SUB_ADMIN')),
	CONSTRAINT "messages_body_check" CHECK (length("messages"."body") BETWEEN 1 AND 1600 AND "messages"."body" ~ '[^[:space:]]')
);
--> statement-breakpoint
ALTER TABLE "requests" DROP CONSTRAINT "requests_status_check";--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "updated_at" timestamp with time zone;--> statement-breakpoint
UPDATE "requests" SET "updated_at" = "created_at";--> statement-breakpoint
ALTER TABLE "requests" ALTER COLUMN "updated_at" SET DEFAULT clock_timestamp(), ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_ticket_id_requests_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_role_code_roles_code_fk" FOREIGN KEY ("role_code") REFERENCES "public"."roles"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "messages_author_request_idx" ON "messages" USING btree ("author_id","request_id");--> statement-breakpoint
CREATE INDEX "messages_author_created_idx" ON "messages" USING btree ("author_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_ticket_id_idx" ON "messages" USING btree ("ticket_id","id");--> statement-breakpoint
CREATE INDEX "requests_updated_idx" ON "requests" USING btree ("updated_at","id") WHERE "requests"."deleted_at" IS NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_version_check" CHECK ("requests"."version" > 0);--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_status_check" CHECK ("requests"."status" IN ('NEW', 'IN_PROGRESS', 'COMPLETED'));
