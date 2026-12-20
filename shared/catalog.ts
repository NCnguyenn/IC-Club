export type Category = { id: string; name: string };
export type Product = {
  id: string;
  name: string;
  categoryId: string;
  summary: string;
  price: number | null;
  isSample: boolean;
  isIllustrative: boolean;
  image: string | null;
  altText: string;
};
export type ProductInfo = Product & { details: string; priceVersion: number };
export type AdminProductRow = Product & { version: number; isVisible: boolean };
export type AdminProduct = AdminProductRow & ProductInfo;
export type AdminCatalogPage = Omit<CatalogPage, "products"> & { products: AdminProductRow[] };
export type CatalogPage = {
  categories: Category[];
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
};
export type CatalogSort = "default" | "price-asc" | "price-desc" | "name";
