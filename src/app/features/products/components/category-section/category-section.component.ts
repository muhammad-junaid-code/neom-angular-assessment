import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ErrorPanelComponent } from '../../../../shared/components/error-panel/error-panel.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ProductCardComponent } from '../product-card/product-card.component';
import { CategoryViewState } from '../../models/category-result.model';

@Component({
  selector: 'app-category-section',
  standalone: true,
  imports: [ErrorPanelComponent, EmptyStateComponent, ProductCardComponent],
  templateUrl: './category-section.component.html',
  styleUrl: './category-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategorySectionComponent {
  readonly title = input.required<string>();
  readonly viewState = input.required<CategoryViewState>();
  readonly retry = output<void>();

  readonly skeletonPlaceholders = [0, 1, 2, 3];
}
