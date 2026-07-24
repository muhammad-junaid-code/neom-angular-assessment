import { Product } from '../models/product.model';

export function filterProducts(products: readonly Product[], rawQuery: string): Product[] {
  const query = rawQuery.trim().toLowerCase();

  if (query.length === 0) {
    return [...products];
  }

  return products.filter(
    (product) =>
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query),
  );
}
