export type AdminOverview = {
  cursor: number;
  counts: { pending: number; fresh: number; waiting: number; quotes: number };
  orders: { code: string; method: "pickup" | "delivery"; total: number; createdAt: string }[];
  tickets: { code: string; name: string; subject: string; excerpt: string; updatedAt: string }[];
  products: { id: string; name: string; image: string | null }[];
};
