import { generateDirectoryRecords } from './directory.fixtures';

describe('generateDirectoryRecords', () => {
  it('generates exactly 8000 records', () => {
    expect(generateDirectoryRecords().length).toBe(8000);
  });

  it('gives every record a unique id and email', () => {
    const records = generateDirectoryRecords();

    expect(new Set(records.map((r) => r.id)).size).toBe(records.length);
    expect(new Set(records.map((r) => r.email)).size).toBe(records.length);
  });

  it('is deterministic across calls', () => {
    const first = generateDirectoryRecords();
    const second = generateDirectoryRecords();

    expect(first).toEqual(second);
  });

  it('lowercases the search key so filtering never needs to at query time', () => {
    const [record] = generateDirectoryRecords();
    expect(record.searchKey).toBe(record.searchKey.toLowerCase());
  });
});
