import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ErrorPanelComponent } from '../../../../shared/components/error-panel/error-panel.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ProductCardComponent } from '../product-card/product-card.component';
import { CategoryViewState } from '../../models/category-result.model';
import { ProductsSearchService } from '../../services/products-search.service';

const PAGE_SIZE = 8;

@Component({
  selector: 'app-category-section',
  standalone: true,
  imports: [ErrorPanelComponent, EmptyStateComponent, ProductCardComponent, MatPaginatorModule],
  templateUrl: './category-section.component.html',
  styleUrl: './category-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategorySectionComponent {
  private readonly searchService = inject(ProductsSearchService);

  readonly title = input.required<string>();
  readonly viewState = input.required<CategoryViewState>();
  readonly searchQuery = input('');
  readonly retry = output<void>();

  readonly skeletonPlaceholders = [0, 1, 2, 3];
  readonly pageSize = PAGE_SIZE;

  private readonly pageIndex = signal(0);
  readonly currentPageIndex = this.pageIndex.asReadonly();

  readonly filteredProducts = computed(() =>
    this.searchService.filter(this.viewState().products, this.searchQuery()),
  );

  readonly pagedProducts = computed(() => {
    const start = this.pageIndex() * PAGE_SIZE;
    return this.filteredProducts().slice(start, start + PAGE_SIZE);
  });

  readonly noMatchMessage = computed(
    () => `No ${this.title().toLowerCase()} products match "${this.searchQuery()}".`,
  );

  constructor() {
    effect(() => {
      if (this.viewState().status === 'pending') {
        this.pageIndex.set(0);
      }
    });

    effect(() => {
      this.searchQuery();
      this.pageIndex.set(0);
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
  }
}
