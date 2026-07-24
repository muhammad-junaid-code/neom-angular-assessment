import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategorySectionComponent } from './category-section.component';
import { CategoryViewState } from '../../models/category-result.model';
import { Product } from '../../models/product.model';

function product(id: string, overrides: Partial<Product> = {}): Product {
  return {
    id,
    name: 'Test Product',
    category: 'electronics',
    price: 20,
    rating: 4.5,
    reviewCount: 12,
    imageColor: '#123456',
    description: 'a fixture product',
    ...overrides,
  };
}

describe('CategorySectionComponent', () => {
  let fixture: ComponentFixture<CategorySectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [CategorySectionComponent] });
    fixture = TestBed.createComponent(CategorySectionComponent);
    fixture.componentRef.setInput('title', 'Electronics');
  });

  function setState(state: CategoryViewState): void {
    fixture.componentRef.setInput('viewState', state);
    fixture.detectChanges();
  }

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  it('shows skeleton placeholders while pending', () => {
    setState({ status: 'pending', category: 'electronics', products: [] });

    expect(root().querySelectorAll('.category-section__skeleton').length).toBeGreaterThan(0);
    expect(root().querySelector('app-error-panel')).toBeNull();
  });

  it('renders a product card per product on success', () => {
    setState({
      status: 'success',
      category: 'electronics',
      products: [product('a'), product('b'), product('c')],
    });

    expect(root().querySelectorAll('app-product-card').length).toBe(3);
  });

  it('shows the empty state when a category succeeds with no products', () => {
    setState({ status: 'success', category: 'electronics', products: [] });

    expect(root().querySelector('app-empty-state')).not.toBeNull();
  });

  it('shows the error panel with the failure message on error', () => {
    setState({
      status: 'error',
      category: 'electronics',
      products: [],
      message: 'Network timeout',
    });

    const panel = root().querySelector('app-error-panel');
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toContain('Network timeout');
  });

  it('emits retry when the error panel requests a retry', () => {
    setState({ status: 'error', category: 'electronics', products: [], message: 'failed' });

    const retrySpy = jasmine.createSpy('retry');
    fixture.componentInstance.retry.subscribe(retrySpy);

    const button = root().querySelector('app-error-panel button');
    button?.dispatchEvent(new Event('click'));

    expect(retrySpy).toHaveBeenCalled();
  });

  it('only renders one page of cards when a category has more products than the page size', () => {
    const products = Array.from({ length: 20 }, (_, i) => product(`p${i}`));
    setState({ status: 'success', category: 'electronics', products });

    expect(root().querySelectorAll('app-product-card').length).toBe(
      fixture.componentInstance.pageSize,
    );
  });

  it('shows the next page of cards after a page change', () => {
    const products = Array.from({ length: 20 }, (_, i) => product(`p${i}`));
    setState({ status: 'success', category: 'electronics', products });

    fixture.componentInstance.onPageChange({ pageIndex: 1, pageSize: 8, length: 20 });
    fixture.detectChanges();

    expect(fixture.componentInstance.pagedProducts().map((p) => p.id)).toEqual(
      products.slice(8, 16).map((p) => p.id),
    );
    expect(root().querySelectorAll('app-product-card').length).toBe(8);
  });

  it('resets back to the first page once a retried category starts loading again', () => {
    const products = Array.from({ length: 20 }, (_, i) => product(`p${i}`));
    setState({ status: 'success', category: 'electronics', products });

    fixture.componentInstance.onPageChange({ pageIndex: 2, pageSize: 8, length: 20 });
    fixture.detectChanges();
    expect(fixture.componentInstance.currentPageIndex()).toBe(2);

    setState({ status: 'pending', category: 'electronics', products: [] });
    expect(fixture.componentInstance.currentPageIndex()).toBe(0);
  });

  it('narrows the grid to products matching the search query', () => {
    const products = [
      product('a', { name: 'Wireless Headphones' }),
      product('b', { name: 'Smart Speaker' }),
    ];
    setState({ status: 'success', category: 'electronics', products });

    fixture.componentRef.setInput('searchQuery', 'headphones');
    fixture.detectChanges();

    expect(root().querySelectorAll('app-product-card').length).toBe(1);
    expect(fixture.componentInstance.filteredProducts().map((p) => p.id)).toEqual(['a']);
  });

  it('shows a no-matches empty state when the search query matches nothing in this category', () => {
    const products = [product('a', { name: 'Wireless Headphones' })];
    setState({ status: 'success', category: 'electronics', products });

    fixture.componentRef.setInput('searchQuery', 'zzzzz');
    fixture.detectChanges();

    const emptyState = root().querySelector('app-empty-state');
    expect(emptyState).not.toBeNull();
    expect(emptyState?.textContent).toContain('zzzzz');
    expect(root().querySelector('app-product-card')).toBeNull();
  });

  it('resets to the first page when the search query changes', () => {
    const products = Array.from({ length: 20 }, (_, i) => product(`p${i}`, { name: `Item ${i}` }));
    setState({ status: 'success', category: 'electronics', products });

    fixture.componentInstance.onPageChange({ pageIndex: 1, pageSize: 8, length: 20 });
    fixture.detectChanges();
    expect(fixture.componentInstance.currentPageIndex()).toBe(1);

    fixture.componentRef.setInput('searchQuery', 'item');
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPageIndex()).toBe(0);
  });
});
