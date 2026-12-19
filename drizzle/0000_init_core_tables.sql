CREATE TABLE "achievements" (
	"id" text PRIMARY KEY NOT NULL,
	"member_id" text NOT NULL,
	"content" text NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "achievements_sort_order_check" CHECK ("achievements"."sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"sort_order" integer NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categories_sort_order_check" CHECK ("categories"."sort_order" >= 0),
	CONSTRAINT "categories_version_check" CHECK ("categories"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" text PRIMARY KEY NOT NULL,
	"group_code" text NOT NULL,
	"full_name" text NOT NULL,
	"title" text NOT NULL,
	"short_title" text,
	"initials" text NOT NULL,
	"phone" text,
	"image_key" text,
	"image_alt" text,
	"sort_order" integer NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "members_group_code_check" CHECK ("members"."group_code" IN ('MENTOR', 'LEADERSHIP')),
	CONSTRAINT "members_sort_order_check" CHECK ("members"."sort_order" >= 0),
	CONSTRAINT "members_version_check" CHECK ("members"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "product_images" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"object_key" text NOT NULL,
	"thumb_key" text NOT NULL,
	"alt_text" text NOT NULL,
	"is_primary" boolean DEFAULT true NOT NULL,
	"is_illustrative" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_images_object_key_unique" UNIQUE("object_key"),
	CONSTRAINT "product_images_thumb_key_unique" UNIQUE("thumb_key"),
	CONSTRAINT "product_images_sort_order_check" CHECK ("product_images"."sort_order" >= 0),
	CONSTRAINT "product_images_version_check" CHECK ("product_images"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"category_id" text NOT NULL,
	"name" text NOT NULL,
	"summary" text NOT NULL,
	"details" text NOT NULL,
	"price" integer,
	"is_sample" boolean DEFAULT false NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"price_version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_price_check" CHECK ("products"."price" IS NULL OR "products"."price" >= 0),
	CONSTRAINT "products_sort_order_check" CHECK ("products"."sort_order" >= 0),
	CONSTRAINT "products_version_check" CHECK ("products"."version" > 0),
	CONSTRAINT "products_price_version_check" CHECK ("products"."price_version" > 0)
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	CONSTRAINT "roles_code_check" CHECK ("roles"."code" IN ('CUSTOMER', 'SUB_ADMIN', 'ADMIN'))
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settings_version_check" CHECK ("settings"."version" > 0)
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"neon_auth_id" uuid NOT NULL,
	"role_code" text DEFAULT 'CUSTOMER' NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"default_address" text,
	"email_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_neon_auth_id_unique" UNIQUE("neon_auth_id"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_code_roles_code_fk" FOREIGN KEY ("role_code") REFERENCES "public"."roles"("code") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "achievements_member_order_idx" ON "achievements" USING btree ("member_id","sort_order");--> statement-breakpoint
CREATE INDEX "categories_order_idx" ON "categories" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "members_group_order_idx" ON "members" USING btree ("group_code","sort_order");--> statement-breakpoint
CREATE INDEX "product_images_product_order_idx" ON "product_images" USING btree ("product_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "product_images_one_primary_idx" ON "product_images" USING btree ("product_id") WHERE "product_images"."is_primary" = true;--> statement-breakpoint
CREATE INDEX "products_category_visible_idx" ON "products" USING btree ("category_id","is_visible","sort_order");--> statement-breakpoint
CREATE INDEX "users_role_code_idx" ON "users" USING btree ("role_code");