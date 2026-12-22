import { handleOrders } from "../../server/orders/create";

export const config = { path: "/api/admin-orders" };

export default function handle(request: Request) {
  return handleOrders(request, request.method === "PATCH" ? "orders.status" : "orders.read");
}
