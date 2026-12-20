import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { changeKinds } from "../../shared/changes";
import { orderStatuses } from "../../shared/orders";
import { ticketStatuses, topics } from "../../shared/requests";

export const roles = pgTable(
  "roles",
  {
    code: text("code").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
  },
  (table) => [
    check("roles_code_check", sql`${table.code} IN ('CUSTOMER', 'SUB_ADMIN', 'ADMIN')`),
  ],
);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    neonAuthId: uuid("neon_auth_id").notNull().unique(),
    roleCode: text("role_code")
      .notNull()
      .default("CUSTOMER")
      .references(() => roles.code, { onDelete: "restrict" }),
    accountType: text("account_type", { enum: ["CUSTOMER", "MEMBER"] }).notNull().default("CUSTOMER"),
    fullName: text("full_name").notNull(),
    major: text("major"),
    studentId: text("student_id"),
    email: text("email").notNull().unique(),
    phone: text("phone"),
    defaultAddress: text("default_address"),
    emailVerified: boolean("email_verified").notNull().default(false),
    authVersion: integer("auth_version").notNull().default(0),
    orderWindowStart: timestamp("order_window_start", { withTimezone: true }),
    orderAttempts: integer("order_attempts").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("users_role_code_idx").on(table.roleCode),
    check("users_account_type_check", sql`${table.accountType} IN ('CUSTOMER', 'MEMBER')`),
    check("users_auth_version_check", sql`${table.authVersion} >= 0`),
    check("users_order_attempts_check", sql`${table.orderAttempts} BETWEEN 0 AND 15`),
    check("users_member_profile_check", sql`${table.accountType} <> 'MEMBER' OR (
      btrim(${table.fullName}, E' \\t\\n\\r\\f\\013') <> ''
      AND ${table.major} IS NOT NULL AND btrim(${table.major}, E' \\t\\n\\r\\f\\013') <> ''
      AND ${table.studentId} IS NOT NULL AND btrim(${table.studentId}, E' \\t\\n\\r\\f\\013') <> ''
    )`),
  ],
);

export const members = pgTable(
  "members",
  {
    id: text("id").primaryKey(),
    groupCode: text("group_code").notNull(),
    fullName: text("full_name").notNull(),
    title: text("title").notNull(),
    shortTitle: text("short_title"),
    initials: text("initials").notNull(),
    phone: text("phone"),
    imageKey: text("image_key"),
    imageAlt: text("image_alt"),
    sortOrder: integer("sort_order").notNull(),
    isVisible: boolean("is_visible").notNull().default(true),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("members_group_code_check", sql`${table.groupCode} IN ('MENTOR', 'LEADERSHIP')`),
    check("members_sort_order_check", sql`${table.sortOrder} >= 0`),
    check("members_version_check", sql`${table.version} > 0`),
    index("members_group_order_idx").on(table.groupCode, table.sortOrder),
  ],
);

export const achievements = pgTable(
  "achievements",
  {
    id: text("id").primaryKey(),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    sortOrder: integer("sort_order").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("achievements_sort_order_check", sql`${table.sortOrder} >= 0`),
    index("achievements_member_order_idx").on(table.memberId, table.sortOrder),
  ],
);

export const settings = pgTable(
  "settings",
  {
    key: text("key").primaryKey(),
    value: text("value").notNull(),
    version: integer("version").notNull().default(1),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("settings_version_check", sql`${table.version} > 0`)],
);

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").notNull(),
    isVisible: boolean("is_visible").notNull().default(true),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("categories_sort_order_check", sql`${table.sortOrder} >= 0`),
    check("categories_version_check", sql`${table.version} > 0`),
    index("categories_order_idx").on(table.sortOrder),
  ],
);

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    summary: text("summary").notNull(),
    details: text("details").notNull(),
    price: integer("price"),
    isSample: boolean("is_sample").notNull().default(false),
    isVisible: boolean("is_visible").notNull().default(true),
    sortOrder: integer("sort_order").notNull(),
    version: integer("version").notNull().default(1),
    priceVersion: integer("price_version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("products_price_check", sql`${table.price} IS NULL OR ${table.price} >= 0`),
    check("products_sort_order_check", sql`${table.sortOrder} >= 0`),
    check("products_version_check", sql`${table.version} > 0`),
    check("products_price_version_check", sql`${table.priceVersion} > 0`),
    index("products_category_visible_idx").on(table.categoryId, table.isVisible, table.sortOrder),
  ],
);

export const productImages = pgTable(
  "product_images",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    objectKey: text("object_key").notNull().unique(),
    thumbKey: text("thumb_key").notNull().unique(),
    altText: text("alt_text").notNull(),
    isPrimary: boolean("is_primary").notNull().default(true),
    isIllustrative: boolean("is_illustrative").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("product_images_sort_order_check", sql`${table.sortOrder} >= 0`),
    check("product_images_version_check", sql`${table.version} > 0`),
    index("product_images_product_order_idx").on(table.productId, table.sortOrder),
    uniqueIndex("product_images_one_primary_idx")
      .on(table.productId)
      .where(sql`${table.isPrimary} = true`),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  },
  table => [primaryKey({ columns: [table.userId, table.productId] })],
);

export const cartItems = pgTable(
  "cart_items",
  {
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
  },
  table => [
    primaryKey({ columns: [table.userId, table.productId] }),
    check("cart_items_quantity_check", sql`${table.quantity} BETWEEN 1 AND 99`),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    code: text("code").notNull().generatedAlwaysAs(sql`'DH-' || lpad(id::text, greatest(4, length(id::text)), '0')`).unique(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "restrict" }),
    requestId: uuid("request_id").notNull(),
    requestHash: text("request_hash").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    method: text("method", { enum: ["delivery", "pickup"] }).notNull(),
    address: text("address").notNull(),
    note: text("note").notNull(),
    total: bigint("total", { mode: "number" }).notNull(),
    status: text("status", { enum: orderStatuses }).notNull().default("PENDING"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`clock_timestamp()`),
  },
  table => [
    uniqueIndex("orders_user_request_idx").on(table.userId, table.requestId),
    index("orders_user_created_idx").on(table.userId, table.createdAt),
    check("orders_method_check", sql`${table.method} IN ('delivery', 'pickup')`),
    check("orders_status_check", sql`${table.status} IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED')`),
    check("orders_total_check", sql`${table.total} >= 0`),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
    productId: text("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    name: text("name").notNull(),
    price: integer("price").notNull(),
    quantity: integer("quantity").notNull(),
  },
  table => [
    primaryKey({ columns: [table.orderId, table.productId] }),
    uniqueIndex("order_items_position_idx").on(table.orderId, table.position),
    check("order_items_position_check", sql`${table.position} BETWEEN 0 AND 49`),
    check("order_items_price_check", sql`${table.price} >= 0`),
    check("order_items_quantity_check", sql`${table.quantity} BETWEEN 1 AND 99`),
  ],
);

export const requests = pgTable(
  "requests",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "restrict" }),
    requestId: uuid("request_id").notNull(),
    type: text("type", { enum: ["CUSTOM", "SUPPORT"] }).notNull(),
    code: text("code").notNull().generatedAlwaysAs(sql`(CASE WHEN type = 'CUSTOM' THEN 'YC-' ELSE 'HT-' END)
      || lpad(id::text, greatest(4, length(id::text)), '0')`).unique(),
    key: uuid("tracking_key").notNull().defaultRandom().unique(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject").notNull(),
    description: text("description").notNull(),
    reference: text("reference").notNull(),
    quantity: integer("quantity"),
    topic: text("topic", { enum: topics }),
    status: text("status", { enum: ticketStatuses }).notNull().default("NEW"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`clock_timestamp()`),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`clock_timestamp()`),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  table => [
    uniqueIndex("requests_user_request_idx").on(table.userId, table.requestId),
    index("requests_user_created_idx").on(table.userId, table.createdAt, table.id),
    index("requests_updated_idx").on(table.updatedAt, table.id).where(sql`${table.deletedAt} IS NULL`),
    check("requests_type_check", sql`(
      ${table.type} = 'CUSTOM' AND ${table.topic} IS NULL
      AND ${table.quantity} IS NOT NULL AND ${table.quantity} BETWEEN 1 AND 999
    ) OR (
      ${table.type} = 'SUPPORT' AND ${table.quantity} IS NULL AND ${table.topic} IS NOT NULL
      AND ${table.topic} IN ('Tìm hiểu điện tử', 'Bài thực hành môn học', 'Đồ án và sản phẩm', 'Thông tin và giá sản phẩm')
    )`),
    check("requests_status_check", sql`${table.status} IN ('NEW', 'IN_PROGRESS', 'COMPLETED')`),
    check("requests_version_check", sql`${table.version} > 0`),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    ticketId: integer("ticket_id").notNull().references(() => requests.id, { onDelete: "restrict" }),
    authorId: uuid("author_id").notNull().references(() => users.id, { onDelete: "restrict" }),
    roleCode: text("role_code").notNull().references(() => roles.code, { onDelete: "restrict" }),
    staff: boolean("staff").notNull(),
    requestId: uuid("request_id").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`clock_timestamp()`),
  },
  table => [
    uniqueIndex("messages_author_request_idx").on(table.authorId, table.requestId),
    index("messages_author_created_idx").on(table.authorId, table.createdAt),
    index("messages_ticket_id_idx").on(table.ticketId, table.id),
    check("messages_staff_check", sql`NOT ${table.staff} OR ${table.roleCode} IN ('ADMIN', 'SUB_ADMIN')`),
    check("messages_body_check", sql`length(${table.body}) BETWEEN 1 AND 1600 AND ${table.body} ~ '[^[:space:]]'`),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: bigint("id", { mode: "number" }).primaryKey(),
    audience: text("audience").notNull().default("admin.refresh"),
    kind: text("kind", { enum: changeKinds }).notNull(),
    code: text("code").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    check("notifications_id_check", sql`${table.id} BETWEEN 1 AND 9007199254740991`),
    check("notifications_audience_check", sql`${table.audience} = 'admin.refresh'`),
    check("notifications_code_check", sql`(
      ${table.kind} IN ('order', 'order-status') AND ${table.code} ~ '^DH-[0-9]{4,10}$'
    ) OR (
      ${table.kind} IN ('ticket', 'ticket-status', 'message', 'reply', 'delete') AND ${table.code} ~ '^(YC|HT)-[0-9]{4,10}$'
    )`),
  ],
);

export type RoleCode = "CUSTOMER" | "SUB_ADMIN" | "ADMIN";
export type MemberGroupCode = "MENTOR" | "LEADERSHIP";
