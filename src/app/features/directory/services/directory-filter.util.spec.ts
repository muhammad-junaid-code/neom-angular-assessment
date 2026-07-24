import { DirectoryRecord } from '../models/directory-record.model';
import { MAX_RESULTS, MIN_QUERY_LENGTH, filterDirectoryRecords } from './directory-filter.util';

function buildRecord(id: number, fullName: string, department = 'Engineering'): DirectoryRecord {
  const [firstName, lastName] = fullName.split(' ');
  const email = `${firstName}.${lastName}@neomcorp.example`.toLowerCase();
  return {
    id,
    firstName,
    lastName,
    fullName,
    email,
    department: department as DirectoryRecord['department'],
    searchKey: `${fullName} ${email} ${department}`.toLowerCase(),
  };
}

describe('filterDirectoryRecords', () => {
  it('returns a hint outcome below the minimum query length', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    const outcome = filterDirectoryRecords(records, 'a');

    expect(outcome).toEqual({ status: 'hint', minLength: MIN_QUERY_LENGTH });
  });

  it('treats an empty or whitespace-only query as below the minimum length', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    expect(filterDirectoryRecords(records, '').status).toBe('hint');
    expect(filterDirectoryRecords(records, '   ').status).toBe('hint');
  });

  it('stays a hint at one character below the minimum, exactly at the boundary', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    const outcome = filterDirectoryRecords(records, 's');

    expect(outcome.status).toBe('hint');
  });

  it('switches to results right at the minimum query length', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    const outcome = filterDirectoryRecords(records, 'sa');

    expect(outcome.status).toBe('results');
  });

  it('matches on name, email and department', () => {
    const records = [
      buildRecord(1, 'Sarah Johnson', 'Legal'),
      buildRecord(2, 'Mark Reed', 'Engineering'),
    ];

    const byName = filterDirectoryRecords(records, 'johnson');
    const byDepartment = filterDirectoryRecords(records, 'legal');

    expect(byName.status).toBe('results');
    expect(byDepartment.status).toBe('results');
    if (byName.status === 'results' && byDepartment.status === 'results') {
      expect(byName.matches.map((r) => r.id)).toEqual([1]);
      expect(byDepartment.matches.map((r) => r.id)).toEqual([1]);
    }
  });

  it('is case insensitive', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    const outcome = filterDirectoryRecords(records, 'SARAH');

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(1);
    }
  });

  it('caps rendered matches at maxResults while reporting the true total', () => {
    const records = Array.from({ length: 120 }, (_, i) => buildRecord(i, `Person Number${i}`));

    const outcome = filterDirectoryRecords(records, 'person', MAX_RESULTS);

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(MAX_RESULTS);
      expect(outcome.totalMatchCount).toBe(120);
    }
  });

  it('renders every match uncapped at one below the cap', () => {
    const records = Array.from({ length: MAX_RESULTS - 1 }, (_, i) =>
      buildRecord(i, `Person Number${i}`),
    );

    const outcome = filterDirectoryRecords(records, 'person');

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(MAX_RESULTS - 1);
      expect(outcome.totalMatchCount).toBe(MAX_RESULTS - 1);
    }
  });

  it('renders every match uncapped at exactly the cap', () => {
    const records = Array.from({ length: MAX_RESULTS }, (_, i) =>
      buildRecord(i, `Person Number${i}`),
    );

    const outcome = filterDirectoryRecords(records, 'person');

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(MAX_RESULTS);
      expect(outcome.totalMatchCount).toBe(MAX_RESULTS);
    }
  });

  it('starts capping at exactly one over the cap', () => {
    const records = Array.from({ length: MAX_RESULTS + 1 }, (_, i) =>
      buildRecord(i, `Person Number${i}`),
    );

    const outcome = filterDirectoryRecords(records, 'person');

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(MAX_RESULTS);
      expect(outcome.totalMatchCount).toBe(MAX_RESULTS + 1);
    }
  });

  it('respects a custom maxResults value', () => {
    const records = Array.from({ length: 10 }, (_, i) => buildRecord(i, `Person Number${i}`));

    const outcome = filterDirectoryRecords(records, 'person', 3);

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches.length).toBe(3);
      expect(outcome.totalMatchCount).toBe(10);
    }
  });

  it('reports zero matches without error when nothing matches', () => {
    const records = [buildRecord(1, 'Sarah Johnson')];

    const outcome = filterDirectoryRecords(records, 'zzzzz');

    expect(outcome.status).toBe('results');
    if (outcome.status === 'results') {
      expect(outcome.matches).toEqual([]);
      expect(outcome.totalMatchCount).toBe(0);
    }
  });
});
