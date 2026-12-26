import type { InputParseResult, ParsedLine } from './types';

export const MAX_IDENTIFIERS = 1000;
export const MAX_INPUT_CHARS = 100_000;

/**
 * Counts non-empty lines after trimming leading and trailing whitespace.
 * Used for live counter feedback in the input panel.
 */
export function countNonEmptyLines(rawInput: string): number {
  if (!rawInput) return 0;
  const rows = rawInput.split(/\r\n|\r|\n/);
  let count = 0;
  for (const row of rows) {
    if (row.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

/**
 * Parses raw multiline user input while preserving original line numbers,
 * original raw text, input order, internal spaces, and punctuation.
 * Blank lines are ignored. Enforces strict character and item count limits
 * without silently truncating or discarding input.
 */
export function parseIdentifierInput(rawInput: string): InputParseResult {
  const charCount = rawInput.length;
  const nonEmptyCount = countNonEmptyLines(rawInput);

  if (charCount > MAX_INPUT_CHARS) {
    return {
      ok: false,
      error: `Input exceeds the maximum limit of ${MAX_INPUT_CHARS.toLocaleString('en-IN')} characters (received ${charCount.toLocaleString('en-IN')}). Please split the list into smaller batches.`,
      nonEmptyCount,
      charCount,
    };
  }

  if (nonEmptyCount > MAX_IDENTIFIERS) {
    return {
      ok: false,
      error: `Input exceeds the maximum limit of ${MAX_IDENTIFIERS.toLocaleString('en-IN')} non-empty identifiers (received ${nonEmptyCount.toLocaleString('en-IN')}). Please split the list into smaller batches.`,
      nonEmptyCount,
      charCount,
    };
  }

  const rows = rawInput.split(/\r\n|\r|\n/);
  const tempEntries: Array<{
    lineNumber: number;
    originalInput: string;
    normalisedInput: string;
  }> = [];

  for (let idx = 0; idx < rows.length; idx += 1) {
    const rawLine = rows[idx] ?? '';
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) {
      continue;
    }

    // Normalise only ASCII lowercase letters to uppercase; never strip internal
    // spaces, hyphens, or other punctuation so invalid characters are caught.
    const normalisedInput = trimmed.toUpperCase();
    tempEntries.push({
      lineNumber: idx + 1,
      originalInput: trimmed,
      normalisedInput,
    });
  }

  const firstLineByValue = new Map<string, number>();
  const countByValue = new Map<string, number>();

  for (const entry of tempEntries) {
    if (!firstLineByValue.has(entry.normalisedInput)) {
      firstLineByValue.set(entry.normalisedInput, entry.lineNumber);
    }
    countByValue.set(entry.normalisedInput, (countByValue.get(entry.normalisedInput) ?? 0) + 1);
  }

  let duplicateCount = 0;
  const lines: ParsedLine[] = tempEntries.map((entry) => {
    const firstLine = firstLineByValue.get(entry.normalisedInput) ?? entry.lineNumber;
    const occurrenceCount = countByValue.get(entry.normalisedInput) ?? 1;
    const isDuplicate = firstLine !== entry.lineNumber;
    if (isDuplicate) {
      duplicateCount += 1;
    }
    return {
      lineNumber: entry.lineNumber,
      originalInput: entry.originalInput,
      normalisedInput: entry.normalisedInput,
      isDuplicate,
      duplicateOfLine: isDuplicate ? firstLine : null,
      occurrenceCount,
    };
  });

  return {
    ok: true,
    lines,
    nonEmptyCount: lines.length,
    charCount,
    duplicateCount,
  };
}
