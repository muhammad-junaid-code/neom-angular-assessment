import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CategorySectionComponent } from '../category-section/category-section.component';
import { ProductsFeedService } from '../../services/products-feed.service';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  ProductCategory,
} from '../../models/product.model';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [CategorySectionComponent],
  providers: [ProductsFeedService],
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPageComponent {
  private readonly feed = inject(ProductsFeedService);

  readonly categories = PRODUCT_CATEGORIES;
  readonly categoryLabels = PRODUCT_CATEGORY_LABELS;
  readonly viewModel = toSignal(this.feed.viewModel$, { requireSync: true });

  retry(category: ProductCategory): void {
    this.feed.retryCategory(category);
  }
}
