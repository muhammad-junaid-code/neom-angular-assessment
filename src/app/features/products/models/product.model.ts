export type ProductCategory = 'electronics' | 'apparel' | 'home' | 'sports';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  'electronics',
  'apparel',
  'home',
  'sports',
];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  electronics: 'Electronics',
  apparel: 'Apparel',
  home: 'Home',
  sports: 'Sports',
};

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly category: ProductCategory;
  readonly price: number;
  readonly rating: number;
  readonly reviewCount: number;
  readonly imageColor: string;
  readonly description: string;
}
