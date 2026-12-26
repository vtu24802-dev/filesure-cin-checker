import type { CompanyTypeEntry } from '../lib/types';

/**
 * Centralised company classification codes recognised in positions 13-15 of
 * Indian Corporate Identification Numbers (CIN).
 *
 * Based on Ministry of Corporate Affairs (MCA) classifications and the
 * Government of India Annual Survey of Industries (ASI) instruction manual.
 * See docs/validation-rules.md for full source notes and conflict resolutions.
 */
export const COMPANY_TYPES: Record<string, CompanyTypeEntry> = {
  PLC: {
    code: 'PLC',
    name: 'Public limited company',
    shortLabel: 'Public Limited',
    note: 'A public company does not imply stock-exchange listing; listing status is encoded separately in position 1.',
  },
  PTC: {
    code: 'PTC',
    name: 'Private limited company',
    shortLabel: 'Private Limited',
  },
  OPC: {
    code: 'OPC',
    name: 'One Person Company',
    shortLabel: 'OPC',
    note: 'Introduced under the Companies Act, 2013 for single-member private companies.',
  },
  GOI: {
    code: 'GOI',
    name: 'Central government company',
    shortLabel: 'Central Govt Co.',
    note: 'Government of India company where the Central Government holds at least 51% paid-up share capital.',
  },
  SGC: {
    code: 'SGC',
    name: 'State government company',
    shortLabel: 'State Govt Co.',
    note: 'Company where one or more State Governments hold at least 51% paid-up share capital.',
  },
  NPL: {
    code: 'NPL',
    name: 'Not-for-profit company',
    shortLabel: 'Not-for-Profit',
    note: 'Historically termed a Licence Company / Section 25 company under the Companies Act, 1956; corresponds to a Section 8 company under the Companies Act, 2013.',
  },
  FLC: {
    code: 'FLC',
    name: 'Foreign public company classification',
    shortLabel: 'Foreign Public Co.',
    note: 'Public limited foreign company classification in MCA / ASI instruction manual tables.',
    disagreementNote:
      'Some third-party blogs informally describe FLC as "Financial Lease Company", whereas government ASI/MCA reference tables classify FLC as a public foreign company classification alongside FTC.',
  },
  FTC: {
    code: 'FTC',
    name: 'Foreign private company classification',
    shortLabel: 'Foreign Private Co.',
    note: 'Private limited subsidiary or foreign company classification registered in India.',
  },
  ULL: {
    code: 'ULL',
    name: 'Public unlimited liability company',
    shortLabel: 'Public Unlimited',
    note: 'Public company in which member liability is not limited by shares.',
  },
  ULT: {
    code: 'ULT',
    name: 'Private unlimited liability company',
    shortLabel: 'Private Unlimited',
    note: 'Private company in which member liability is not limited by shares.',
  },
  GAP: {
    code: 'GAP',
    name: 'Public guarantee and association company',
    shortLabel: 'Public Guarantee',
    note: 'Public company limited by guarantee rather than share capital (also referred to as General Association Public).',
  },
  GAT: {
    code: 'GAT',
    name: 'Private guarantee and association company',
    shortLabel: 'Private Guarantee',
    note: 'Private company limited by guarantee rather than share capital (also referred to as General Association Private).',
  },
};

export const ALL_COMPANY_TYPE_LIST: CompanyTypeEntry[] = Object.values(COMPANY_TYPES);

export function lookupCompanyType(code: string): CompanyTypeEntry | undefined {
  return COMPANY_TYPES[code];
}
