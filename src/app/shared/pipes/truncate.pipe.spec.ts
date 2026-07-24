import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns the original string when shorter than the limit', () => {
    expect(pipe.transform('short text', 20)).toBe('short text');
  });

  it('returns the original string when exactly at the limit', () => {
    expect(pipe.transform('12345', 5)).toBe('12345');
  });

  it('truncates and appends an ellipsis when longer than the limit', () => {
    expect(pipe.transform('this text is much too long', 10)).toBe('this text…');
  });

  it('trims trailing whitespace before appending the ellipsis', () => {
    expect(pipe.transform('word another word', 5)).toBe('word…');
  });

  it('defaults to a maxLength of 80', () => {
    const longText = 'a'.repeat(100);
    expect(pipe.transform(longText).length).toBe(81);
  });

  it('never cuts a word in half, even when the limit lands mid-word', () => {
    const text = 'Bringing a portable edge to your electronics routine — meet the headphones.';
    const result = pipe.transform(text, 70);

    expect(result.endsWith('…')).toBe(true);
    const withoutEllipsis = result.slice(0, -1);
    expect(withoutEllipsis.endsWith(' ')).toBe(false);
    expect(text.startsWith(withoutEllipsis)).toBe(true);
    expect(text[withoutEllipsis.length]).toBe(' ');
  });

  it('falls back to a hard cut when a single word exceeds the limit', () => {
    const text = 'a'.repeat(50);
    expect(pipe.transform(text, 10)).toBe(`${'a'.repeat(10)}…`);
  });
});
