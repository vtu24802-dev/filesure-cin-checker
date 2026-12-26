import { lookupCompanyType } from '../data/companyTypes';
import { lookupStateCode } from '../data/stateCodes';
import type { DecodedFields, FieldValidationOutput } from './types';

export const CIN_LENGTH = 21;

/**
 * Earliest plausible incorporation year.
 * India's first statutory company registration law was the Joint Stock Companies
 * Act, 1850 (followed by the 1857 Act introducing limited liability). Active
 * legacy entities such as The Bombay Burmah Trading Corporation (1863) carry
 * 19th-century years inside their CINs. See docs/validation-rules.md.
 */
export const MIN_INCORPORATION_YEAR = 1850;

const FIVE_DIGITS_RE = /^[0-9]{5}$/;
const FOUR_DIGITS_RE = /^[0-9]{4}$/;
const SIX_DIGITS_RE = /^[0-9]{6}$/;

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function createUnavailableDecodedFields(): DecodedFields {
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
 * Validates a normalised (trimmed, uppercased) CIN candidate independently
 * across all six segments. When length !== 21, positional decoding is skipped
 * to avoid misleading field results.
 */
export function validateCin(normalised: string, currentYear: number = getCurrentYear()): FieldValidationOutput {
  const errors: string[] = [];
  const warnings: string[] = [];
  const decoded = createUnavailableDecodedFields();

  if (normalised.length !== CIN_LENGTH) {
    errors.push(
      `CIN must contain exactly ${CIN_LENGTH} characters (received ${normalised.length}).`,
    );
    if (/\s/.test(normalised)) {
      errors.push('CIN cannot contain internal spaces.');
    }
    return {
      status: 'invalid',
      identifierKind: 'CIN',
      entityType: 'Company',
      decoded,
      errors,
      warnings,
    };
  }

  // Extract segments by fixed positions (0-indexed)
  const listingPrefix = normalised.slice(0, 1); // Position 1
  const industryCode = normalised.slice(1, 6); // Positions 2-6
  const stateCode = normalised.slice(6, 8); // Positions 7-8
  const yearSegment = normalised.slice(8, 12); // Positions 9-12
  const companyTypeCode = normalised.slice(12, 15); // Positions 13-15
  const registrationNumber = normalised.slice(15, 21); // Positions 16-21

  // 1. Listing status (Position 1) — decoded strictly independently from company type
  if (listingPrefix === 'L') {
    decoded.listingStatus = 'Listed';
  } else if (listingPrefix === 'U') {
    decoded.listingStatus = 'Unlisted';
  } else {
    errors.push('Listing prefix must be L or U.');
  }

  // 2. Industry classification code (Positions 2-6)
  if (FIVE_DIGITS_RE.test(industryCode)) {
    decoded.industryCode = industryCode;
  } else {
    errors.push('Industry code must contain five digits.');
  }

  // 3. State / UT code (Positions 7-8)
  const stateEntry = lookupStateCode(stateCode);
  if (stateEntry) {
    decoded.stateCode = stateEntry.code;
    decoded.stateName = stateEntry.name;
    if (stateEntry.note) {
      decoded.stateNote = stateEntry.note;
    }
    if (stateEntry.category === 'historical') {
      warnings.push(`Historical state code ${stateEntry.code}: ${stateEntry.name}.`);
    }
  } else {
    errors.push(`State code ${stateCode} is not recognised.`);
  }

  // 4. Incorporation year (Positions 9-12)
  if (!FOUR_DIGITS_RE.test(yearSegment)) {
    errors.push('Incorporation year must contain four digits.');
  } else {
    const yearValue = Number.parseInt(yearSegment, 10);
    if (yearValue > currentYear) {
      errors.push(`Incorporation year cannot be in the future (received ${yearSegment}, current year is ${currentYear}).`);
    } else if (yearValue < MIN_INCORPORATION_YEAR) {
      errors.push(
        `Incorporation year must be ${MIN_INCORPORATION_YEAR} or later (received ${yearSegment}).`,
      );
    } else {
      decoded.incorporationYear = yearSegment;
    }
  }

  // 5. Company classification code (Positions 13-15)
  const companyTypeEntry = lookupCompanyType(companyTypeCode);
  if (companyTypeEntry) {
    decoded.companyTypeCode = companyTypeEntry.code;
    decoded.companyTypeName = companyTypeEntry.name;
    if (companyTypeEntry.note) {
      decoded.companyTypeNote = companyTypeEntry.note;
    }
  } else {
    errors.push(`Company type code ${companyTypeCode} is not recognised.`);
  }

  // 6. Registration number (Positions 16-21) — leading zeros preserved as string
  if (SIX_DIGITS_RE.test(registrationNumber)) {
    decoded.registrationNumber = registrationNumber;
  } else {
    errors.push('Registration number must contain six digits.');
  }

  // Note: If any field failed, mark status invalid; callers must not treat decoded
  // fields as authoritative for invalid identifiers.
  return {
    status: errors.length === 0 ? 'valid' : 'invalid',
    identifierKind: 'CIN',
    entityType: 'Company',
    decoded: errors.length === 0 ? decoded : createUnavailableDecodedFields(),
    errors,
    warnings: errors.length === 0 ? warnings : [],
  };
}
