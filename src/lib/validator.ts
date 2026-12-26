import { CIN_LENGTH, createUnavailableDecodedFields, getCurrentYear, validateCin } from './cinValidator';
import { LLPIN_LENGTH, LLPIN_PATTERN, validateLlpin } from './llpinValidator';
import type { BatchValidationResult, IdentifierKind, ParsedLine, ValidationResult } from './types';

/**
 * Classifies a normalised identifier string as a CIN candidate, an LLPIN
 * candidate, or ambiguous/unknown without inventing certainty on malformed input.
 */
export function detectIdentifierKind(normalised: string): IdentifierKind {
  // Exact valid LLPIN match
  if (LLPIN_PATTERN.test(normalised)) {
    return 'LLPIN';
  }

  // Exact 21-char string without hyphens is treated as a CIN candidate
  if (normalised.length === CIN_LENGTH && !normalised.includes('-')) {
    return 'CIN';
  }

  // Short strings containing a hyphen in the LLPIN pattern neighbourhood
  if (/^[A-Z0-9]{1,5}-[A-Z0-9]{1,6}$/.test(normalised)) {
    return 'LLPIN';
  }

  // 7-char string without hyphen resembling AAA1234 (missing hyphen LLPIN)
  if (/^[A-Z]{3}[0-9]{4}$/.test(normalised)) {
    return 'LLPIN';
  }

  // Long alphanumeric strings close to CIN length (e.g. 18-24 chars, starts with letter + digits)
  if (normalised.length >= 16 && normalised.length <= 26 && /^[A-Z][0-9A-Z]+$/.test(normalised)) {
    return 'CIN';
  }

  // Short 6-10 char pure alphanumeric strings that aren't clearly LLPIN stay Unknown
  if (normalised.length === LLPIN_LENGTH && normalised.includes('-')) {
    return 'LLPIN';
  }

  return 'Unknown';
}

export function validateParsedLine(
  parsed: ParsedLine,
  currentYear: number = getCurrentYear(),
): ValidationResult {
  const kind = detectIdentifierKind(parsed.normalisedInput);
  const warnings: string[] = [];

  if (parsed.isDuplicate && parsed.duplicateOfLine !== null) {
    warnings.push(`Duplicate entry (first seen on line ${parsed.duplicateOfLine}).`);
  }

  if (kind === 'CIN') {
    const out = validateCin(parsed.normalisedInput, currentYear);
    return {
      lineNumber: parsed.lineNumber,
      originalInput: parsed.originalInput,
      normalisedInput: parsed.normalisedInput,
      status: out.status,
      identifierKind: 'CIN',
      entityType: 'Company',
      decoded: out.decoded,
      errors: out.errors,
      warnings: [...out.warnings, ...warnings],
      isDuplicate: parsed.isDuplicate,
      duplicateOfLine: parsed.duplicateOfLine,
    };
  }

  if (kind === 'LLPIN') {
    const out = validateLlpin(parsed.normalisedInput);
    return {
      lineNumber: parsed.lineNumber,
      originalInput: parsed.originalInput,
      normalisedInput: parsed.normalisedInput,
      status: out.status,
      identifierKind: 'LLPIN',
      entityType: 'LLP',
      decoded: out.decoded,
      errors: out.errors,
      warnings: [...out.warnings, ...warnings],
      isDuplicate: parsed.isDuplicate,
      duplicateOfLine: parsed.duplicateOfLine,
    };
  }

  // Ambiguous / malformed input — do not guess entity type
  const errors: string[] = [
    `Unrecognised identifier format (length ${parsed.normalisedInput.length}). Expected a 21-character CIN or an 8-character LLPIN such as AAA-1234.`,
  ];

  if (/\s/.test(parsed.normalisedInput)) {
    errors.push('Identifier contains internal spaces.');
  }
  if (/[^A-Z0-9\s-]/.test(parsed.normalisedInput)) {
    errors.push('Identifier contains unexpected special characters.');
  }

  return {
    lineNumber: parsed.lineNumber,
    originalInput: parsed.originalInput,
    normalisedInput: parsed.normalisedInput,
    status: 'invalid',
    identifierKind: 'Unknown',
    entityType: 'Unknown',
    decoded: createUnavailableDecodedFields(),
    errors,
    warnings,
    isDuplicate: parsed.isDuplicate,
    duplicateOfLine: parsed.duplicateOfLine,
  };
}

/**
 * Convenience helper for validating a single standalone identifier string.
 */
export function validateIdentifier(
  rawInput: string,
  currentYear: number = getCurrentYear(),
): ValidationResult {
  const trimmed = rawInput.trim();
  const parsed: ParsedLine = {
    lineNumber: 1,
    originalInput: trimmed,
    normalisedInput: trimmed.toUpperCase(),
    isDuplicate: false,
    duplicateOfLine: null,
    occurrenceCount: 1,
  };
  return validateParsedLine(parsed, currentYear);
}

export function validateBatch(
  lines: ParsedLine[],
  currentYear: number = getCurrentYear(),
): BatchValidationResult {
  const results = lines.map((line) => validateParsedLine(line, currentYear));

  let valid = 0;
  let invalid = 0;
  let duplicates = 0;

  for (const r of results) {
    if (r.status === 'valid') valid += 1;
    else invalid += 1;
    if (r.isDuplicate) duplicates += 1;
  }

  return {
    results,
    summary: {
      total: results.length,
      valid,
      invalid,
      duplicates,
    },
    checkedAt: new Date().toISOString(),
  };
}
