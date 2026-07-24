import { Product, ProductCategory } from './product.model';

export type CategoryFetchResult =
  | { status: 'success'; category: ProductCategory; products: Product[] }
  | { status: 'error'; category: ProductCategory; message: string };

export type CategoryStatus = 'pending' | 'success' | 'error';

export interface CategoryViewState {
  readonly status: CategoryStatus;
  readonly category: ProductCategory;
  readonly products: Product[];
  readonly message?: string;
}

export type ProductsViewModel = Record<ProductCategory, CategoryViewState>;
