export interface SkateProduct {
  id?: string;
  name: string;
  category: string;
  sku?: string;
  specs?: string;
  manufacturer?: string;
  unitCost?: number;
  retailPrice: number;
  stock: number;
  minStockAlert?: number;
  updatedAt?: string;
}