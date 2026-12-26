import { describe, expect, it } from 'vitest';
import { escapeCsvValue, formatResultsAsText, generateCsv, sanitizeCsvCell } from '../lib/export';
import { parseIdentifierInput } from '../lib/inputParser';
import { validateBatch } from '../lib/validator';

describe('export utilities', () => {
  it('neutralises spreadsheet formula injection prefixes', () => {
    expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-cmd')).toBe("'-cmd");
    expect(sanitizeCsvCell('@HYPERLINK("http://x")')).toBe("'@HYPERLINK(\"http://x\")");
    expect(sanitizeCsvCell('\tfoo')).toBe("'\tfoo");
    expect(sanitizeCsvCell('AAA-1234')).toBe('AAA-1234');
  });

  it('escapes commas, quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvValue('hello, world')).toBe('"hello, world"');
    expect(escapeCsvValue('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvValue(42)).toBe('42');
  });

  it('generates CSV with all columns, leading zeros preserved, and formula safety', () => {
    const parsed = parseIdentifierInput(
      'L17110MH1973PLC019786\nAAA-1234\n=CMD|\' /C calc\'!A0\nAAA-1234',
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const batch = validateBatch(parsed.lines, 2026);
    const csv = generateCsv(batch.results);
    const rows = csv.split('\r\n');

    expect(rows[0]).toBe(
      'Line Number,Original Input,Normalised Identifier,Validation Status,Entity Type,Listing Status,State,Incorporation Year,Company Type,Industry Code,Registration Number,Errors,Duplicate',
    );
    expect(rows).toHaveLength(5); // header + 4 rows
    expect(rows[1]).toContain('019786');
    expect(rows[1]).toContain('17110');
    expect(rows[1]).toContain('Valid format');
    expect(rows[2]).toContain('Not applicable');
    expect(rows[2]).toContain('Not encoded');
    // Formula injection must be prefixed with a single quote
    expect(rows[3]).toContain("'=CMD|");
    expect(rows[4]).toContain('Yes (duplicate of line 2)');
  });

  it('formats readable plain text results including disclaimer', () => {
    const parsed = parseIdentifierInput('L17110MH1973PLC019786\nAAA-12X4');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const batch = validateBatch(parsed.lines, 2026);
    const text = formatResultsAsText(batch.results);

    expect(text).toContain('FileSure — CIN & LLPIN Format Check Results');
    expect(text).toContain('Total checked: 2 | Valid format: 1 | Invalid format: 1');
    expect(text).toContain('Maharashtra (MH)');
    expect(text).toContain('019786');
    expect(text).toContain('Errors:');
    expect(text).toContain('MCA records');
  });
});
