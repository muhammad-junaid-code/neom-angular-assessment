import { Injectable } from '@angular/core';
import { generateDirectoryRecords } from '../data/directory.fixtures';
import { DirectoryRecord } from '../models/directory-record.model';

@Injectable({ providedIn: 'root' })
export class DirectoryDataService {
  readonly records: readonly DirectoryRecord[] = generateDirectoryRecords();
}
