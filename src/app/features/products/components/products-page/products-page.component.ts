import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { CategorySectionComponent } from '../category-section/category-section.component';
import { ProductsFeedService } from '../../services/products-feed.service';
import { ProductsSearchService } from '../../services/products-search.service';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  ProductCategory,
} from '../../models/product.model';

const SEARCH_DEBOUNCE_MS = 140;

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    CategorySectionComponent,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  providers: [ProductsFeedService],
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPageComponent {
  private readonly feed = inject(ProductsFeedService);
  private readonly searchService = inject(ProductsSearchService);

  readonly categories = PRODUCT_CATEGORIES;
  readonly categoryLabels = PRODUCT_CATEGORY_LABELS;
  readonly viewModel = toSignal(this.feed.viewModel$, { requireSync: true });

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly searchQuery = toSignal(
    this.searchControl.valueChanges.pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      map((value) => value.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );

  readonly searchSummary = computed(() => {
    const query = this.searchQuery();
    if (!query) {
      return null;
    }

    const viewModel = this.viewModel();
    let matched = 0;

    for (const category of this.categories) {
      const state = viewModel[category];
      if (state.status === 'success') {
        matched += this.searchService.filter(state.products, query).length;
      }
    }

    return { query, matched };
  });

  retry(category: ProductCategory): void {
    this.feed.retryCategory(category);
  }
}
