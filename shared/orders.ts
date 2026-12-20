export type OrderRequest = {
  requestId: string;
  source: "cart" | "direct";
  name: string;
  confirmed: true;
  phone: string;
  method: "delivery" | "pickup";
  address: string;
  note: string;
  items: { productId: string; price: number; priceVersion: number; quantity: number }[];
};

export const orderStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
export type OrderStatus = typeof orderStatuses[number];

export type Order = Pick<OrderRequest, "name" | "phone" | "method" | "address" | "note"> & {
  code: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  items: { productId: string; name: string; price: number; quantity: number }[];
};

export type AdminOrderPage = {
  orders: Pick<Order, "code" | "createdAt" | "name" | "method" | "total" | "status">[];
  cursor: number;
  page: number;
  pageSize: number;
  total: number;
};

export type OrderChange = { productId: string; price: number | null; priceVersion: number | null };
export type OrderIssue = {
  error: string;
  reason?: "price" | "unavailable" | "cart" | "reused";
  changes?: OrderChange[];
};
