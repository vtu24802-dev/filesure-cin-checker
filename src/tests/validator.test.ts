import { describe, expect, it } from 'vitest';
import { ALL_COMPANY_TYPE_LIST } from '../data/companyTypes';
import { ALL_STATE_CODE_LIST } from '../data/stateCodes';
import { getCurrentYear, MIN_INCORPORATION_YEAR, validateCin } from '../lib/cinValidator';
import { validateLlpin } from '../lib/llpinValidator';
import { validateIdentifier } from '../lib/validator';

describe('CIN validation engine', () => {
  const currentYear = getCurrentYear();

  it('decodes the reference example L17110MH1973PLC019786 accurately', () => {
    const result = validateIdentifier('L17110MH1973PLC019786', currentYear);
    expect(result.status).toBe('valid');
    expect(result.entityType).toBe('Company');
    expect(result.identifierKind).toBe('CIN');
    expect(result.decoded.listingStatus).toBe('Listed');
    expect(result.decoded.industryCode).toBe('17110');
    expect(result.decoded.stateCode).toBe('MH');
    expect(result.decoded.stateName).toBe('Maharashtra');
    expect(result.decoded.incorporationYear).toBe('1973');
    expect(result.decoded.companyTypeCode).toBe('PLC');
    expect(result.decoded.companyTypeName).toBe('Public limited company');
    expect(result.decoded.registrationNumber).toBe('019786');
    expect(result.errors).toEqual([]);
  });

  it.each([
    ['L17110MH1973PLC019786', 'Listed', 'Maharashtra', '1973', 'PLC', '019786'],
    ['U72900KA2020PTC134567', 'Unlisted', 'Karnataka', '2020', 'PTC', '134567'],
    ['U74999TN2014OPC098340', 'Unlisted', 'Tamil Nadu', '2014', 'OPC', '098340'],
    ['U74900DL2015PTC282029', 'Unlisted', 'Delhi', '2015', 'PTC', '282029'],
  ])('validates known valid CIN %s', (cin, listing, state, year, typeCode, regNo) => {
    const result = validateIdentifier(cin, currentYear);
    expect(result.status).toBe('valid');
    expect(result.decoded.listingStatus).toBe(listing);
    expect(result.decoded.stateName).toBe(state);
    expect(result.decoded.incorporationYear).toBe(year);
    expect(result.decoded.companyTypeCode).toBe(typeCode);
    expect(result.decoded.registrationNumber).toBe(regNo);
  });

  it('decodes listing status independently from company type', () => {
    const unlistedPublic = validateIdentifier('U17110MH1999PLC000123', currentYear);
    expect(unlistedPublic.status).toBe('valid');
    expect(unlistedPublic.decoded.listingStatus).toBe('Unlisted');
    expect(unlistedPublic.decoded.companyTypeCode).toBe('PLC');

    const listedOther = validateIdentifier('L17110MH1999GOI000123', currentYear);
    expect(listedOther.status).toBe('valid');
    expect(listedOther.decoded.listingStatus).toBe('Listed');
    expect(listedOther.decoded.companyTypeCode).toBe('GOI');
  });

  it('preserves leading zeros in industry code and registration number', () => {
    const result = validateIdentifier('U00123MH2020PTC000007', currentYear);
    expect(result.status).toBe('valid');
    expect(result.decoded.industryCode).toBe('00123');
    expect(result.decoded.registrationNumber).toBe('000007');
  });

  it('validates every supported state, UT, historical, and regional code', () => {
    for (const entry of ALL_STATE_CODE_LIST) {
      const cin = `U72900${entry.code}2020PTC001234`;
      const result = validateCin(cin, currentYear);
      expect(result.status, `Expected state code ${entry.code} to be valid`).toBe('valid');
      expect(result.decoded.stateCode).toBe(entry.code);
      expect(result.decoded.stateName).toBe(entry.name);
      if (entry.category === 'historical') {
        expect(result.warnings.length).toBeGreaterThan(0);
      }
    }
  });

  it('validates every supported company type classification', () => {
    for (const ct of ALL_COMPANY_TYPE_LIST) {
      const cin = `U72900MH2020${ct.code}001234`;
      const result = validateCin(cin, currentYear);
      expect(result.status, `Expected company type ${ct.code} to be valid`).toBe('valid');
      expect(result.decoded.companyTypeCode).toBe(ct.code);
      expect(result.decoded.companyTypeName).toBe(ct.name);
    }
  });

  it('uses authoritative foreign public company meaning for FLC and historical note for NPL', () => {
    const flc = validateCin('U72900MH2020FLC001234', currentYear);
    expect(flc.decoded.companyTypeName).toBe('Foreign public company classification');

    const npl = validateCin('U72900MH2020NPL001234', currentYear);
    expect(npl.decoded.companyTypeName).toBe('Not-for-profit company');
    expect(npl.decoded.companyTypeNote).toContain('Section 8');
  });

  it('rejects unrecognised state code and reports exact error', () => {
    const result = validateIdentifier('L17110ZZ1973PLC019786', currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors).toContain('State code ZZ is not recognised.');
    expect(result.decoded.stateName).toBe('—');
  });

  it('rejects postal abbreviations that are not verified CIN codes', () => {
    const result = validateIdentifier('U72900CG2020PTC001234', currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors).toContain('State code CG is not recognised.');
  });

  it.each([
    ['L17110MH1973PLC01978', 'CIN must contain exactly 21 characters'],
    ['X17110MH1973PLC019786', 'Listing prefix must be L or U.'],
    ['LABCDEMH1973PLC019786', 'Industry code must contain five digits.'],
    ['L17110ZZ1973PLC019786', 'State code ZZ is not recognised.'],
    ['L17110MHABCDPLC019786', 'Incorporation year must contain four digits.'],
    ['L17110MH1973XYZ019786', 'Company type code XYZ is not recognised.'],
    ['L17110MH1973PLC01978A', 'Registration number must contain six digits.'],
  ])('reports exact error for invalid CIN %s', (cin, expectedSubstring) => {
    const result = validateIdentifier(cin, currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.includes(expectedSubstring))).toBe(true);
  });

  it('reports all applicable field errors when length is 21', () => {
    const result = validateCin('XABCDEZZABCDXYZ12345A', currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors).toHaveLength(6);
  });

  it('skips positional decoding when length is incorrect', () => {
    const result = validateIdentifier('L17110MH1973PLC01978', currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors).toHaveLength(1);
    expect(result.decoded.stateName).toBe('—');
    expect(result.decoded.listingStatus).toBe('—');
  });

  it('validates future year dynamically and enforces minimum year boundary', () => {
    const futureYear = currentYear + 1;
    const futureResult = validateCin(`U72900MH${futureYear}PTC001234`, currentYear);
    expect(futureResult.status).toBe('invalid');
    expect(futureResult.errors.some((e) => e.includes('future'))).toBe(true);

    const currentYearResult = validateCin(`U72900MH${currentYear}PTC001234`, currentYear);
    expect(currentYearResult.status).toBe('valid');

    const minYearValid = validateCin(`U72900MH${MIN_INCORPORATION_YEAR}PTC001234`, currentYear);
    expect(minYearValid.status).toBe('valid');

    const tooEarly = validateCin(`U72900MH${MIN_INCORPORATION_YEAR - 1}PTC001234`, currentYear);
    expect(tooEarly.status).toBe('invalid');
    expect(tooEarly.errors.some((e) => e.includes(String(MIN_INCORPORATION_YEAR)))).toBe(true);
  });

  it('rejects internal spaces inside a 21-char CIN candidate', () => {
    const result = validateIdentifier('L17110 MH1973PLC01978', currentYear);
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.includes('Industry code') || e.includes('State code'))).toBe(true);
  });
});

describe('LLPIN validation engine', () => {
  it.each(['AAA-1234', 'ACR-0527', 'ZZZ-0001'])('accepts valid LLPIN %s', (llpin) => {
    const result = validateIdentifier(llpin);
    expect(result.status).toBe('valid');
    expect(result.entityType).toBe('LLP');
    expect(result.identifierKind).toBe('LLPIN');
    expect(result.decoded.listingStatus).toBe('Not applicable');
    expect(result.decoded.stateName).toBe('Not encoded');
    expect(result.decoded.incorporationYear).toBe('Not encoded');
    expect(result.decoded.companyTypeName).toBe('Limited Liability Partnership');
  });

  it('rejects missing hyphen AAA1234', () => {
    const result = validateIdentifier('AAA1234');
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.toLowerCase().includes('missing hyphen'))).toBe(true);
  });

  it('rejects wrong letter count AA-1234', () => {
    const result = validateLlpin('AA-1234');
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.toLowerCase().includes('letter count'))).toBe(true);
  });

  it('rejects letter in numeric portion AAA-12X4', () => {
    const result = validateIdentifier('AAA-12X4');
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.toLowerCase().includes('letter'))).toBe(true);
  });

  it('rejects incorrect length AAA-12345', () => {
    const result = validateIdentifier('AAA-12345');
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.toLowerCase().includes('incorrect length'))).toBe(true);
  });

  it('rejects numeric prefix 123-4567', () => {
    const result = validateIdentifier('123-4567');
    expect(result.status).toBe('invalid');
    expect(result.errors.some((e) => e.toLowerCase().includes('prefix must contain letters'))).toBe(true);
  });
});

describe('Ambiguous, special, and HTML-like input handling', () => {
  it.each([
    'ABC',
    '12345',
    '<script>alert(1)</script>',
    'L17110MH!@#$PLC019786',
    'hello world',
  ])('safely rejects malformed input %s without crashing', (input) => {
    const result = validateIdentifier(input);
    expect(result.status).toBe('invalid');
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('does not claim certainty about entity type for ambiguous strings', () => {
    const result = validateIdentifier('XYZ99');
    expect(result.status).toBe('invalid');
    expect(result.entityType).toBe('Unknown');
    expect(result.identifierKind).toBe('Unknown');
  });

  it('normalises lowercase and leading/trailing whitespace in validateIdentifier', () => {
    const result = validateIdentifier('  l17110mh1973plc019786  ');
    expect(result.status).toBe('valid');
    expect(result.originalInput).toBe('l17110mh1973plc019786');
    expect(result.normalisedInput).toBe('L17110MH1973PLC019786');
    expect(result.decoded.stateName).toBe('Maharashtra');
  });

  it('handles very long identifiers safely without crashing or guessing entity type', () => {
    const veryLong = 'L17110MH1973PLC019786'.repeat(20);
    const result = validateIdentifier(veryLong);
    expect(result.status).toBe('invalid');
    expect(result.entityType).toBe('Unknown');
    expect(result.errors.some((e) => e.includes(`length ${veryLong.length}`))).toBe(true);
  });
});
