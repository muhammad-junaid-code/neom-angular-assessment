import { DirectoryRecord } from '../models/directory-record.model';

export const MIN_QUERY_LENGTH = 2;
export const MAX_RESULTS = 50;

export type DirectoryFilterOutcome =
  | { status: 'hint'; minLength: number }
  | { status: 'results'; matches: DirectoryRecord[]; totalMatchCount: number; durationMs: number };

export function filterDirectoryRecords(
  records: readonly DirectoryRecord[],
  rawQuery: string,
  maxResults: number = MAX_RESULTS,
): DirectoryFilterOutcome {
  const query = rawQuery.trim().toLowerCase();

  if (query.length < MIN_QUERY_LENGTH) {
    return { status: 'hint', minLength: MIN_QUERY_LENGTH };
  }

  const start = performance.now();
  const matches: DirectoryRecord[] = [];
  let totalMatchCount = 0;

  for (const record of records) {
    if (record.searchKey.indexOf(query) !== -1) {
      totalMatchCount++;
      if (matches.length < maxResults) {
        matches.push(record);
      }
    }
  }

  const durationMs = performance.now() - start;

  return { status: 'results', matches, totalMatchCount, durationMs };
}
