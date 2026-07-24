import { Injectable, inject } from '@angular/core';
import { Observable, Subject, merge, of } from 'rxjs';
import { catchError, map, scan, shareReplay, startWith, switchMap } from 'rxjs/operators';
import { ProductsApiService } from './products-api.service';
import {
  CategoryFetchResult,
  CategoryViewState,
  ProductsViewModel,
} from '../models/category-result.model';
import { PRODUCT_CATEGORIES, ProductCategory } from '../models/product.model';

type CategoryStreamEvent = CategoryFetchResult | { status: 'pending'; category: ProductCategory };

function createInitialViewModel(): ProductsViewModel {
  return PRODUCT_CATEGORIES.reduce((viewModel, category) => {
    viewModel[category] = { status: 'pending', category, products: [] };
    return viewModel;
  }, {} as ProductsViewModel);
}

function toViewState(event: CategoryStreamEvent): CategoryViewState {
  if (event.status === 'success') {
    return { status: 'success', category: event.category, products: event.products };
  }
  if (event.status === 'error') {
    return { status: 'error', category: event.category, products: [], message: event.message };
  }
  return { status: 'pending', category: event.category, products: [] };
}

function applyEvent(viewModel: ProductsViewModel, event: CategoryStreamEvent): ProductsViewModel {
  return { ...viewModel, [event.category]: toViewState(event) };
}

@Injectable()
export class ProductsFeedService {
  private readonly api = inject(ProductsApiService);

  private readonly retryTriggers: Record<ProductCategory, Subject<void>> =
    PRODUCT_CATEGORIES.reduce(
      (triggers, category) => {
        triggers[category] = new Subject<void>();
        return triggers;
      },
      {} as Record<ProductCategory, Subject<void>>,
    );

  readonly viewModel$: Observable<ProductsViewModel> = merge(
    ...PRODUCT_CATEGORIES.map((category) => this.categoryStream(category)),
  ).pipe(
    scan(applyEvent, createInitialViewModel()),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  retryCategory(category: ProductCategory): void {
    this.retryTriggers[category].next();
  }

  private categoryStream(category: ProductCategory): Observable<CategoryStreamEvent> {
    return this.retryTriggers[category].pipe(
      startWith(undefined),
      switchMap(() => this.fetchResult(category)),
    );
  }

  private fetchResult(category: ProductCategory): Observable<CategoryStreamEvent> {
    return this.api.fetchCategory(category).pipe(
      map((products): CategoryStreamEvent => ({ status: 'success', category, products })),
      catchError((error: unknown) =>
        of<CategoryStreamEvent>({
          status: 'error',
          category,
          message: error instanceof Error ? error.message : 'Unknown error',
        }),
      ),
      startWith<CategoryStreamEvent>({ status: 'pending', category }),
    );
  }
}
