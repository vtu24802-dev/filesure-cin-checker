export type ValidationStatus = 'valid' | 'invalid';

export type EntityType = 'Company' | 'LLP' | 'Unknown';

export type IdentifierKind = 'CIN' | 'LLPIN' | 'Unknown';

export type StatusFilter = 'all' | 'valid' | 'invalid';

export type StateCodeCategory = 'current' | 'historical' | 'sub-jurisdiction';

export interface StateCodeEntry {
  code: string;
  name: string;
  category: StateCodeCategory;
  note?: string;
}

export interface CompanyTypeEntry {
  code: string;
  name: string;
  shortLabel: string;
  note?: string;
  /** Documents discrepancies across third-party references where applicable. */
  disagreementNote?: string;
}

export interface ParsedLine {
  lineNumber: number;
  originalInput: string;
  normalisedInput: string;
  isDuplicate: boolean;
  duplicateOfLine: number | null;
  occurrenceCount: number;
}

export interface InputParseSuccess {
  ok: true;
  lines: ParsedLine[];
  nonEmptyCount: number;
  charCount: number;
  duplicateCount: number;
}

export interface InputParseError {
  ok: false;
  error: string;
  nonEmptyCount: number;
  charCount: number;
}

export type InputParseResult = InputParseSuccess | InputParseError;

export interface DecodedFields {
  listingStatus: string;
  industryCode: string;
  stateCode: string;
  stateName: string;
  stateNote?: string;
  incorporationYear: string;
  companyTypeCode: string;
  companyTypeName: string;
  companyTypeNote?: string;
  registrationNumber: string;
}

export interface ValidationResult {
  lineNumber: number;
  originalInput: string;
  normalisedInput: string;
  status: ValidationStatus;
  identifierKind: IdentifierKind;
  entityType: EntityType;
  decoded: DecodedFields;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
  duplicateOfLine: number | null;
}

export interface ValidationSummary {
  total: number;
  valid: number;
  invalid: number;
  duplicates: number;
}

export interface BatchValidationResult {
  results: ValidationResult[];
  summary: ValidationSummary;
  checkedAt: string;
}

export interface FieldValidationOutput {
  status: ValidationStatus;
  identifierKind: Exclude<IdentifierKind, 'Unknown'>;
  entityType: Exclude<EntityType, 'Unknown'>;
  decoded: DecodedFields;
  errors: string[];
  warnings: string[];
}
