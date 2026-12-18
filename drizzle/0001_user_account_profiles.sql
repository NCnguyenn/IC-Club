ALTER TABLE "users" ADD COLUMN "account_type" text DEFAULT 'CUSTOMER' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "major" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "student_id" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "auth_version" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_account_type_check" CHECK ("users"."account_type" IN ('CUSTOMER', 'MEMBER'));--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_auth_version_check" CHECK ("users"."auth_version" >= 0);--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_member_profile_check" CHECK ("users"."account_type" <> 'MEMBER' OR (
      btrim("users"."full_name", E' \t\n\r\f\013') <> ''
      AND "users"."major" IS NOT NULL AND btrim("users"."major", E' \t\n\r\f\013') <> ''
      AND "users"."student_id" IS NOT NULL AND btrim("users"."student_id", E' \t\n\r\f\013') <> ''
    ));