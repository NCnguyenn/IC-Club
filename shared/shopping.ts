import type { Product } from "./catalog";

export type CartLine = Product & { quantity: number; priceVersion: number; available: boolean };
