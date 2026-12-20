import { handleShopping } from "../../server/shopping";

export const config = { path: "/api/favorites" };

export default function handle(request: Request) {
  return handleShopping(request, "favorites");
}
