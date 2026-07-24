import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';
import { filterProducts } from './products-search.util';

@Injectable({ providedIn: 'root' })
export class ProductsSearchService {
  filter(products: readonly Product[], query: string): Product[] {
    return filterProducts(products, query);
  }
}
