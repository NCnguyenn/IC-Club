import { handleShopping } from "../../server/shopping";

export const config = { path: "/api/cart" };

export default function handle(request: Request) {
  return handleShopping(request, "cart");
}
