CREATE TABLE "requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "requests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"type" text NOT NULL,
	"code" text GENERATED ALWAYS AS ((CASE WHEN type = 'CUSTOM' THEN 'YC-' ELSE 'HT-' END)
      || lpad(id::text, greatest(4, length(id::text)), '0')) STORED NOT NULL,
	"tracking_key" uuid DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"description" text NOT NULL,
	"reference" text NOT NULL,
	"quantity" integer,
	"topic" text,
	"status" text DEFAULT 'NEW' NOT NULL,
	"created_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "requests_code_unique" UNIQUE("code"),
	CONSTRAINT "requests_tracking_key_unique" UNIQUE("tracking_key"),
	CONSTRAINT "requests_type_check" CHECK ((
      "requests"."type" = 'CUSTOM' AND "requests"."topic" IS NULL
      AND "requests"."quantity" IS NOT NULL AND "requests"."quantity" BETWEEN 1 AND 999
    ) OR (
      "requests"."type" = 'SUPPORT' AND "requests"."quantity" IS NULL AND "requests"."topic" IS NOT NULL
      AND "requests"."topic" IN ('Tìm hiểu điện tử', 'Bài thực hành môn học', 'Đồ án và sản phẩm', 'Thông tin và giá sản phẩm')
    )),
	CONSTRAINT "requests_status_check" CHECK ("requests"."status" = 'NEW')
);
--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "requests_user_request_idx" ON "requests" USING btree ("user_id","request_id");--> statement-breakpoint
CREATE INDEX "requests_user_created_idx" ON "requests" USING btree ("user_id","created_at","id");