import { describe, expect, it } from 'vitest';
import {
  countNonEmptyLines,
  MAX_IDENTIFIERS,
  MAX_INPUT_CHARS,
  parseIdentifierInput,
} from '../lib/inputParser';

describe('inputParser', () => {
  it('handles empty and whitespace-only input', () => {
    expect(countNonEmptyLines('')).toBe(0);
    expect(countNonEmptyLines('   \n\t\r\n  ')).toBe(0);

    const parsed = parseIdentifierInput('   \n\t\n  ');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.lines).toEqual([]);
      expect(parsed.nonEmptyCount).toBe(0);
    }
  });

  it('supports Windows and Unix line endings, ignores blank lines, and preserves original line numbers', () => {
    const raw = '\r\n  l17110mh1973plc019786  \r\n\r\n\n  aaa-1234\n';
    const parsed = parseIdentifierInput(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.lines).toHaveLength(2);
      expect(parsed.lines[0]).toMatchObject({
        lineNumber: 2,
        originalInput: 'l17110mh1973plc019786',
        normalisedInput: 'L17110MH1973PLC019786',
        isDuplicate: false,
      });
      expect(parsed.lines[1]).toMatchObject({
        lineNumber: 5,
        originalInput: 'aaa-1234',
        normalisedInput: 'AAA-1234',
        isDuplicate: false,
      });
    }
  });

  it('does not silently remove internal spaces or punctuation', () => {
    const parsed = parseIdentifierInput('AAA - 1234\nL17110 MH1973PLC019786');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.lines[0]?.normalisedInput).toBe('AAA - 1234');
      expect(parsed.lines[1]?.normalisedInput).toBe('L17110 MH1973PLC019786');
    }
  });

  it('keeps duplicates visible in input order and marks repeated occurrences', () => {
    const parsed = parseIdentifierInput('AAA-1234\naaa-1234\nACR-0527\nAAA-1234');
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.lines).toHaveLength(4);
      expect(parsed.duplicateCount).toBe(2);
      expect(parsed.lines[0]?.isDuplicate).toBe(false);
      expect(parsed.lines[1]).toMatchObject({ isDuplicate: true, duplicateOfLine: 1 });
      expect(parsed.lines[2]?.isDuplicate).toBe(false);
      expect(parsed.lines[3]).toMatchObject({ isDuplicate: true, duplicateOfLine: 1 });
    }
  });

  it('rejects input exceeding MAX_IDENTIFIERS without silently truncating', () => {
    const lines = Array.from({ length: MAX_IDENTIFIERS + 1 }, () => 'AAA-1234').join('\n');
    const parsed = parseIdentifierInput(lines);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.error).toContain('1,000');
      expect(parsed.nonEmptyCount).toBe(MAX_IDENTIFIERS + 1);
    }
  });

  it('rejects input exceeding MAX_INPUT_CHARS without silently truncating', () => {
    const oversized = 'A'.repeat(MAX_INPUT_CHARS + 1);
    const parsed = parseIdentifierInput(oversized);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.error).toContain('1,00,000');
      expect(parsed.charCount).toBe(MAX_INPUT_CHARS + 1);
    }
  });
});
