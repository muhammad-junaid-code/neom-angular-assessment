import { Injectable } from '@angular/core';
import { DirectoryRecord } from '../models/directory-record.model';
import {
  DirectoryFilterOutcome,
  MAX_RESULTS,
  filterDirectoryRecords,
} from './directory-filter.util';

@Injectable({ providedIn: 'root' })
export class DirectoryFilterService {
  filter(
    records: readonly DirectoryRecord[],
    query: string,
    maxResults: number = MAX_RESULTS,
  ): DirectoryFilterOutcome {
    return filterDirectoryRecords(records, query, maxResults);
  }
}
