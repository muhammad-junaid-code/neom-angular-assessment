import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ProductsFeedService } from './products-feed.service';
import { ProductsApiService } from './products-api.service';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '../models/product.model';

function productFor(category: ProductCategory): Product {
  return {
    id: `${category}-1`,
    name: `${category} item`,
    category,
    price: 10,
    rating: 4,
    reviewCount: 2,
    imageColor: '#000000',
    description: 'a test product',
  };
}

describe('ProductsFeedService', () => {
  let apiSpy: jasmine.SpyObj<ProductsApiService>;
  let service: ProductsFeedService;

  beforeEach(() => {
    apiSpy = jasmine.createSpyObj('ProductsApiService', ['fetchCategory']);
    apiSpy.fetchCategory.and.callFake((category: ProductCategory) =>
      category === 'home'
        ? throwError(() => new Error('upstream failed'))
        : of([productFor(category)]),
    );

    TestBed.configureTestingModule({
      providers: [ProductsFeedService, { provide: ProductsApiService, useValue: apiSpy }],
    });
    service = TestBed.inject(ProductsFeedService);
  });

  it('resolves every category into the view model, keyed by category', (done) => {
    service.viewModel$.subscribe((viewModel) => {
      if (PRODUCT_CATEGORIES.every((category) => viewModel[category].status !== 'pending')) {
        expect(viewModel.electronics.status).toBe('success');
        expect(viewModel.apparel.status).toBe('success');
        expect(viewModel.sports.status).toBe('success');
        done();
      }
    });
  });

  it('isolates a failing category so the others still resolve', (done) => {
    service.viewModel$.subscribe((viewModel) => {
      if (PRODUCT_CATEGORIES.every((category) => viewModel[category].status !== 'pending')) {
        expect(viewModel.home.status).toBe('error');
        expect(viewModel.home.message).toContain('upstream failed');
        expect(viewModel.electronics.status).toBe('success');
        expect(viewModel.apparel.status).toBe('success');
        expect(viewModel.sports.status).toBe('success');
        done();
      }
    });
  });

  it('never lets a single category error terminate the merged stream', () => {
    let completed = false;
    let errored = false;

    const subscription = service.viewModel$.subscribe({
      error: () => (errored = true),
      complete: () => (completed = true),
    });

    expect(errored).toBe(false);
    expect(completed).toBe(false);
    subscription.unsubscribe();
  });

  it('retryCategory re-fetches only the retried category', () => {
    const subscription = service.viewModel$.subscribe();
    apiSpy.fetchCategory.calls.reset();

    service.retryCategory('electronics');

    expect(apiSpy.fetchCategory).toHaveBeenCalledOnceWith('electronics');
    subscription.unsubscribe();
  });
});
