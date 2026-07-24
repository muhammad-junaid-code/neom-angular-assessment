import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LoadingService } from '../../../core/services/loading.service';
import { simulateFailingRequest, simulateRequest } from '../../../core/http/simulate-request';
import { generateCategoryProducts } from '../data/products.fixtures';
import { PRODUCT_CATEGORY_LABELS, Product, ProductCategory } from '../models/product.model';

const CATEGORY_DELAYS_MS: Record<ProductCategory, number> = {
  electronics: 400,
  apparel: 900,
  home: 1600,
  sports: 2300,
};

const FAILING_CATEGORIES: ReadonlySet<ProductCategory> = new Set(['home']);

@Injectable({ providedIn: 'root' })
export class ProductsApiService {
  private readonly loading = inject(LoadingService);

  fetchCategory(category: ProductCategory): Observable<Product[]> {
    const delayMs = CATEGORY_DELAYS_MS[category];

    if (FAILING_CATEGORIES.has(category)) {
      const message = `Could not load ${PRODUCT_CATEGORY_LABELS[category]} products. The upstream service did not respond in time.`;
      return simulateFailingRequest(this.loading, message, delayMs);
    }

    return simulateRequest(this.loading, generateCategoryProducts(category), delayMs);
  }
}
