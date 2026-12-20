CREATE TABLE "notifications" (
	"id" bigint PRIMARY KEY NOT NULL,
	"audience" text DEFAULT 'admin.refresh' NOT NULL,
	"kind" text NOT NULL,
	"code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notifications_id_check" CHECK ("notifications"."id" BETWEEN 1 AND 9007199254740991),
	CONSTRAINT "notifications_audience_check" CHECK ("notifications"."audience" = 'admin.refresh'),
	CONSTRAINT "notifications_code_check" CHECK ((
      "notifications"."kind" IN ('order', 'order-status') AND "notifications"."code" ~ '^DH-[0-9]{4,10}$'
    ) OR (
      "notifications"."kind" IN ('ticket', 'ticket-status', 'message', 'reply', 'delete') AND "notifications"."code" ~ '^(YC|HT)-[0-9]{4,10}$'
    ))
);
