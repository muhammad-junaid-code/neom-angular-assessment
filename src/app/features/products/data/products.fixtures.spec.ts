import { generateCategoryProducts } from './products.fixtures';
import { PRODUCT_CATEGORIES } from '../models/product.model';

describe('generateCategoryProducts', () => {
  it('generates 40 products for each category', () => {
    for (const category of PRODUCT_CATEGORIES) {
      expect(generateCategoryProducts(category).length).toBe(40);
    }
  });

  it('is deterministic across calls for the same category', () => {
    const first = generateCategoryProducts('electronics');
    const second = generateCategoryProducts('electronics');

    expect(first).toEqual(second);
  });

  it('gives every product in a category a unique id', () => {
    const products = generateCategoryProducts('apparel');
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });

  it('keeps price and rating within their intended ranges', () => {
    const products = generateCategoryProducts('home');

    for (const product of products) {
      expect(product.price).toBeGreaterThan(0);
      expect(product.rating).toBeGreaterThanOrEqual(3.5);
      expect(product.rating).toBeLessThanOrEqual(5);
      expect(product.reviewCount).toBeGreaterThanOrEqual(5);
      expect(product.reviewCount).toBeLessThan(485);
    }
  });

  it('does not step prices or ratings by a fixed, visibly arithmetic amount', () => {
    const products = generateCategoryProducts('sports');

    const priceDeltas = new Set(
      products.slice(1).map((product, i) => product.price - products[i].price),
    );
    const ratingDeltas = new Set(
      products.slice(1).map((product, i) => product.rating - products[i].rating),
    );

    expect(priceDeltas.size).toBeGreaterThan(1);
    expect(ratingDeltas.size).toBeGreaterThan(1);
  });

  it('uses more than one description template across a category', () => {
    const templateMarkers = [
      'designed for everyday',
      'take on the classic',
      'edge to your',
      'fans will appreciate',
    ];
    const products = generateCategoryProducts('electronics');

    const templatesUsed = new Set(
      products.map(
        (product) =>
          templateMarkers.find((marker) => product.description.includes(marker)) ?? 'unknown',
      ),
    );

    expect(templatesUsed.has('unknown')).toBe(false);
    expect(templatesUsed.size).toBeGreaterThan(1);
  });
});
