import type { DecodedFields, FieldValidationOutput } from './types';

export const LLPIN_LENGTH = 8; // 3 letters + '-' + 4 digits
export const LLPIN_PATTERN = /^[A-Z]{3}-[0-9]{4}$/;

const THREE_LETTERS_RE = /^[A-Z]{3}$/;
const FOUR_DIGITS_RE = /^[0-9]{4}$/;
const ONLY_DIGITS_RE = /^[0-9]+$/;
const HAS_LETTERS_RE = /[A-Z]/;

export function createLlpinDecodedFields(): DecodedFields {
  return {
    listingStatus: 'Not applicable',
    industryCode: 'Not encoded',
    stateCode: 'Not encoded',
    stateName: 'Not encoded',
    incorporationYear: 'Not encoded',
    companyTypeCode: 'LLP',
    companyTypeName: 'Limited Liability Partnership',
    registrationNumber: 'Not encoded',
  };
}

function createInvalidLlpinDecodedFields(): DecodedFields {
  return {
    listingStatus: '—',
    industryCode: '—',
    stateCode: '—',
    stateName: '—',
    incorporationYear: '—',
    companyTypeCode: '—',
    companyTypeName: '—',
    registrationNumber: '—',
  };
}

/**
 * Validates a normalised (trimmed, uppercased) LLPIN candidate against the
 * standard MCA format AAA-1234 (3 ASCII letters, hyphen, 4 ASCII digits).
 * Reports component-level errors for malformed inputs.
 */
export function validateLlpin(normalised: string): FieldValidationOutput {
  const errors: string[] = [];

  if (LLPIN_PATTERN.test(normalised)) {
    return {
      status: 'valid',
      identifierKind: 'LLPIN',
      entityType: 'LLP',
      decoded: createLlpinDecodedFields(),
      errors: [],
      warnings: [],
    };
  }

  if (/\s/.test(normalised)) {
    errors.push('LLPIN cannot contain internal spaces.');
  }

  const hyphenParts = normalised.split('-');

  if (hyphenParts.length === 1) {
    // Missing hyphen (e.g. AAA1234)
    if (/^[A-Z]{3}[0-9]{4}$/.test(normalised)) {
      errors.push('Missing hyphen. Standard LLPIN format is AAA-1234 (three letters, hyphen, four digits).');
    } else {
      errors.push('LLPIN must include a hyphen separating three letters and four digits (for example, AAA-1234).');
      if (normalised.length !== 7) {
        errors.push(`Incorrect length. Expected ${LLPIN_LENGTH} characters including the hyphen (received ${normalised.length}).`);
      }
    }
  } else if (hyphenParts.length > 2) {
    errors.push('LLPIN must contain exactly one hyphen (format: AAA-1234).');
  } else {
    const prefix = hyphenParts[0] ?? '';
    const suffix = hyphenParts[1] ?? '';

    if (normalised.length !== LLPIN_LENGTH) {
      errors.push(`Incorrect length. LLPIN must contain ${LLPIN_LENGTH} characters including the hyphen (received ${normalised.length}).`);
    }

    if (prefix.length !== 3) {
      errors.push(`Incorrect letter count. Prefix must contain exactly three letters (received ${prefix.length}).`);
    } else if (!THREE_LETTERS_RE.test(prefix)) {
      if (ONLY_DIGITS_RE.test(prefix)) {
        errors.push('Prefix must contain letters only (A–Z).');
      } else {
        errors.push('Prefix must contain three ASCII letters (A–Z).');
      }
    }

    if (suffix.length !== 4) {
      errors.push(`Incorrect digit count. Numeric portion must contain exactly four digits (received ${suffix.length}).`);
    } else if (!FOUR_DIGITS_RE.test(suffix)) {
      if (HAS_LETTERS_RE.test(suffix)) {
        errors.push('Numeric portion contains a letter; it must contain four digits (0–9).');
      } else {
        errors.push('Numeric portion must contain four ASCII digits (0–9).');
      }
    }
  }

  return {
    status: 'invalid',
    identifierKind: 'LLPIN',
    entityType: 'LLP',
    decoded: createInvalidLlpinDecodedFields(),
    errors: errors.length > 0 ? errors : ['LLPIN must match the format AAA-1234.'],
    warnings: [],
  };
}
