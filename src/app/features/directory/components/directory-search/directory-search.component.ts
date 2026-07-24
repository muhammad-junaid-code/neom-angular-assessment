import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { DirectoryDataService } from '../../services/directory-data.service';
import { DirectoryFilterService } from '../../services/directory-filter.service';
import { DirectoryRecord } from '../../models/directory-record.model';

const ITEM_SIZE_PX = 56;
const MAX_VISIBLE_ROWS = 6;
const DEBOUNCE_MS = 200;

@Component({
  selector: 'app-directory-search',
  standalone: true,
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    ScrollingModule,
    EmptyStateComponent,
  ],
  templateUrl: './directory-search.component.html',
  styleUrl: './directory-search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DirectorySearchComponent {
  private readonly directoryData = inject(DirectoryDataService);
  private readonly filterService = inject(DirectoryFilterService);

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly recordCount = this.directoryData.records.length;

  readonly filterOutcome = toSignal(
    this.searchControl.valueChanges.pipe(
      debounceTime(DEBOUNCE_MS),
      map((value) => value.trim()),
      distinctUntilChanged(),
      map((query) => this.filterService.filter(this.directoryData.records, query)),
    ),
    { initialValue: this.filterService.filter(this.directoryData.records, '') },
  );

  readonly viewportHeight = computed(() => {
    const outcome = this.filterOutcome();
    if (outcome.status !== 'results') {
      return 0;
    }
    const visibleRows = Math.min(outcome.matches.length, MAX_VISIBLE_ROWS);
    return visibleRows * ITEM_SIZE_PX;
  });

  readonly itemSize = ITEM_SIZE_PX;

  trackByRecordId(_index: number, record: DirectoryRecord): number {
    return record.id;
  }
}
