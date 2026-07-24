import { Product } from '../models/product.model';
import { filterProducts } from './products-search.util';

function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'electronics-1',
    name: 'Wireless Headphones',
    category: 'electronics',
    price: 129,
    rating: 4.5,
    reviewCount: 42,
    imageColor: '#5b7fdb',
    description: 'A reliable pick for everyday use, built to last.',
    ...overrides,
  };
}

describe('filterProducts', () => {
  it('returns every product when the query is empty', () => {
    const products = [buildProduct({ id: 'a' }), buildProduct({ id: 'b' })];

    expect(filterProducts(products, '')).toEqual(products);
  });

  it('treats a whitespace-only query the same as an empty one', () => {
    const products = [buildProduct({ id: 'a' })];

    expect(filterProducts(products, '   ')).toEqual(products);
  });

  it('matches on an exact product name', () => {
    const products = [
      buildProduct({ id: 'a', name: 'Wireless Headphones' }),
      buildProduct({ id: 'b', name: 'Smart Speaker' }),
    ];

    const results = filterProducts(products, 'Wireless Headphones');

    expect(results.map((p) => p.id)).toEqual(['a']);
  });

  it('matches on a partial name substring', () => {
    const products = [
      buildProduct({ id: 'a', name: 'Wireless Headphones' }),
      buildProduct({ id: 'b', name: 'Smart Speaker' }),
    ];

    const results = filterProducts(products, 'phone');

    expect(results.map((p) => p.id)).toEqual(['a']);
  });

  it('matches on the description when the name does not match', () => {
    const products = [
      buildProduct({
        id: 'a',
        name: 'Ultra Speaker',
        description: 'An ultra take on the classic speaker, made for daily wear.',
      }),
      buildProduct({ id: 'b', name: 'Smart Camera', description: 'Nothing relevant here.' }),
    ];

    const results = filterProducts(products, 'classic speaker');

    expect(results.map((p) => p.id)).toEqual(['a']);
  });

  it('is case insensitive', () => {
    const products = [buildProduct({ id: 'a', name: 'Wireless Headphones' })];

    expect(filterProducts(products, 'WIRELESS headphones')).toEqual(products);
  });

  it('returns an empty array when nothing matches', () => {
    const products = [buildProduct({ id: 'a', name: 'Wireless Headphones' })];

    expect(filterProducts(products, 'zzzzz')).toEqual([]);
  });
});
