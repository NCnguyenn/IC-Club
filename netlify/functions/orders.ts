import { handleOrders } from "../../server/orders/create";

export const config = { path: "/api/orders" };

export default function handle(request: Request) {
  return handleOrders(request, "orders.own");
}
