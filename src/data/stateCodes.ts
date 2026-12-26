import type { StateCodeEntry } from '../lib/types';

/**
 * Centralised state, union territory, historical, and sub-jurisdiction ROC
 * codes recognised in positions 7-8 of Indian Corporate Identification Numbers (CIN).
 *
 * Sources and rationale are documented in docs/validation-rules.md.
 * Postal/GSTIN abbreviations that are not documented as CIN codes are excluded.
 */
export const STATE_CODES: Record<string, StateCodeEntry> = {
  // Core 36 state and union territory codes
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands', category: 'current' },
  AP: {
    code: 'AP',
    name: 'Andhra Pradesh',
    category: 'current',
    note: 'Pre-2014 registrations from the Telangana region also carry AP.',
  },
  AR: { code: 'AR', name: 'Arunachal Pradesh', category: 'current' },
  AS: { code: 'AS', name: 'Assam', category: 'current' },
  BR: { code: 'BR', name: 'Bihar', category: 'current' },
  CH: { code: 'CH', name: 'Chandigarh', category: 'current' },
  CT: {
    code: 'CT',
    name: 'Chhattisgarh',
    category: 'current',
    note: 'Standard MCA CIN code for Chhattisgarh (distinct from the postal/GST code CG).',
  },
  DN: {
    code: 'DN',
    name: 'Dadra and Nagar Haveli',
    category: 'historical',
    note: 'Merged with Daman and Diu in 2020 into a single UT; existing CINs retain DN.',
  },
  DD: {
    code: 'DD',
    name: 'Daman and Diu',
    category: 'historical',
    note: 'Merged with Dadra and Nagar Haveli in 2020 into a single UT; existing CINs retain DD.',
  },
  DL: { code: 'DL', name: 'Delhi', category: 'current' },
  GA: { code: 'GA', name: 'Goa', category: 'current' },
  GJ: { code: 'GJ', name: 'Gujarat', category: 'current' },
  HR: { code: 'HR', name: 'Haryana', category: 'current' },
  HP: { code: 'HP', name: 'Himachal Pradesh', category: 'current' },
  JK: {
    code: 'JK',
    name: 'Jammu and Kashmir',
    category: 'current',
    note: 'Pre-2019 registrations from Ladakh also carry JK.',
  },
  JH: { code: 'JH', name: 'Jharkhand', category: 'current' },
  KA: { code: 'KA', name: 'Karnataka', category: 'current' },
  KL: { code: 'KL', name: 'Kerala', category: 'current' },
  LD: { code: 'LD', name: 'Lakshadweep', category: 'current' },
  MP: { code: 'MP', name: 'Madhya Pradesh', category: 'current' },
  MH: { code: 'MH', name: 'Maharashtra', category: 'current' },
  MN: { code: 'MN', name: 'Manipur', category: 'current' },
  ML: { code: 'ML', name: 'Meghalaya', category: 'current' },
  MZ: { code: 'MZ', name: 'Mizoram', category: 'current' },
  NL: { code: 'NL', name: 'Nagaland', category: 'current' },
  OR: {
    code: 'OR',
    name: 'Odisha',
    category: 'historical',
    note: 'Legacy CIN code derived from the former spelling "Orissa"; newer records also use OD.',
  },
  PY: { code: 'PY', name: 'Puducherry', category: 'current' },
  PB: { code: 'PB', name: 'Punjab', category: 'current' },
  RJ: { code: 'RJ', name: 'Rajasthan', category: 'current' },
  SK: { code: 'SK', name: 'Sikkim', category: 'current' },
  TN: { code: 'TN', name: 'Tamil Nadu', category: 'current' },
  TG: {
    code: 'TG',
    name: 'Telangana',
    category: 'current',
    note: 'Adopted after the 2014 bifurcation of Andhra Pradesh; TS also appears in some MCA records.',
  },
  TR: { code: 'TR', name: 'Tripura', category: 'current' },
  UP: { code: 'UP', name: 'Uttar Pradesh', category: 'current' },
  UR: {
    code: 'UR',
    name: 'Uttarakhand',
    category: 'historical',
    note: 'Legacy CIN code for Uttarakhand (formerly Uttaranchal); newer records also use UT.',
  },
  WB: { code: 'WB', name: 'West Bengal', category: 'current' },

  // Verified historical, alternative, and regional sub-jurisdiction CIN codes
  UT: {
    code: 'UT',
    name: 'Uttarakhand',
    category: 'current',
    note: 'Updated MCA CIN code for Uttarakhand (replacing legacy code UR in newer registrations).',
  },
  TZ: {
    code: 'TZ',
    name: 'Tamil Nadu (RoC Coimbatore)',
    category: 'sub-jurisdiction',
    note: 'Regional Registrar of Companies code used for Coimbatore jurisdiction within Tamil Nadu.',
  },
  LA: {
    code: 'LA',
    name: 'Ladakh',
    category: 'current',
    note: 'Union Territory carved out of Jammu and Kashmir in 2019; older entities retain JK.',
  },
  OD: {
    code: 'OD',
    name: 'Odisha',
    category: 'current',
    note: 'Updated MCA CIN code aligning with the official state name Odisha (replacing legacy OR).',
  },
  TS: {
    code: 'TS',
    name: 'Telangana',
    category: 'current',
    note: 'Alternative/updated MCA CIN code seen for Telangana registrations alongside TG.',
  },
};

export const ALL_STATE_CODE_LIST: StateCodeEntry[] = Object.values(STATE_CODES);

export function lookupStateCode(code: string): StateCodeEntry | undefined {
  return STATE_CODES[code];
}
