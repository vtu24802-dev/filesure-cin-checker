import type { ValidationResult } from './types';

const CSV_HEADERS = [
  'Line Number',
  'Original Input',
  'Normalised Identifier',
  'Validation Status',
  'Entity Type',
  'Listing Status',
  'State',
  'Incorporation Year',
  'Company Type',
  'Industry Code',
  'Registration Number',
  'Errors',
  'Duplicate',
] as const;

/**
 * Neutralises spreadsheet formula injection (OWASP CSV Injection guidance)
 * by prefixing values that start with '=', '+', '-', '@', tab, or carriage return
 * with a single quote.
 */
export function sanitizeCsvCell(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Escapes a single CSV value per RFC 4180 after applying formula-injection protection.
 */
export function escapeCsvValue(raw: string | number): string {
  const str = typeof raw === 'number' ? String(raw) : sanitizeCsvCell(raw);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an RFC 4180 CSV string for all checked validation results.
 * Leading zeros in industry and registration codes are preserved verbatim in
 * the CSV text; spreadsheet apps like Excel may still auto-format numeric
 * columns when opened directly unless imported as text.
 */
export function generateCsv(results: ValidationResult[]): string {
  const rows: string[] = [CSV_HEADERS.map(escapeCsvValue).join(',')];

  for (const r of results) {
    const statusLabel = r.status === 'valid' ? 'Valid format' : 'Invalid format';
    const duplicateLabel = r.isDuplicate
      ? `Yes (duplicate of line ${r.duplicateOfLine ?? '?'})`
      : 'No';

    const stateDisplay =
      r.status === 'valid' && r.identifierKind === 'CIN'
        ? `${r.decoded.stateName} (${r.decoded.stateCode})`
        : r.decoded.stateName;

    const companyTypeDisplay =
      r.status === 'valid' && r.identifierKind === 'CIN'
        ? `${r.decoded.companyTypeName} (${r.decoded.companyTypeCode})`
        : r.decoded.companyTypeName;

    const cells: Array<string | number> = [
      r.lineNumber,
      r.originalInput,
      r.normalisedInput,
      statusLabel,
      r.entityType,
      r.decoded.listingStatus,
      stateDisplay,
      r.decoded.incorporationYear,
      companyTypeDisplay,
      r.decoded.industryCode,
      r.decoded.registrationNumber,
      r.errors.join(' | '),
      duplicateLabel,
    ];

    rows.push(cells.map(escapeCsvValue).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Formats validation results as clean, readable plain text for clipboard copy.
 */
export function formatResultsAsText(results: ValidationResult[]): string {
  const lines: string[] = [];
  const validCount = results.filter((r) => r.status === 'valid').length;
  const invalidCount = results.length - validCount;

  lines.push('FileSure — CIN & LLPIN Format Check Results');
  lines.push(`Total checked: ${results.length} | Valid format: ${validCount} | Invalid format: ${invalidCount}`);
  lines.push('Note: Format validation only. Official registration and status require MCA records.');
  lines.push('');

  for (const r of results) {
    const statusLabel = r.status === 'valid' ? 'Valid format' : 'Invalid format';
    const dupTag = r.isDuplicate ? ` [Duplicate of line ${r.duplicateOfLine ?? '?'}]` : '';
    lines.push(`Line ${r.lineNumber}: ${r.normalisedInput} — ${statusLabel}${dupTag}`);
    lines.push(`  Entity: ${r.entityType}`);

    if (r.status === 'valid') {
      if (r.identifierKind === 'CIN') {
        lines.push(`  Listing status: ${r.decoded.listingStatus}`);
        lines.push(`  Industry code: ${r.decoded.industryCode}`);
        lines.push(`  State: ${r.decoded.stateName} (${r.decoded.stateCode})`);
        lines.push(`  Incorporation year: ${r.decoded.incorporationYear}`);
        lines.push(`  Company type: ${r.decoded.companyTypeName} (${r.decoded.companyTypeCode})`);
        lines.push(`  Registration number: ${r.decoded.registrationNumber}`);
      } else if (r.identifierKind === 'LLPIN') {
        lines.push(`  Listing status: ${r.decoded.listingStatus}`);
        lines.push(`  State: ${r.decoded.stateName}`);
        lines.push(`  Incorporation year: ${r.decoded.incorporationYear}`);
        lines.push(`  Company type: ${r.decoded.companyTypeName}`);
      }
    } else if (r.errors.length > 0) {
      lines.push(`  Errors: ${r.errors.join(' | ')}`);
    }

    lines.push('');
  }

  return lines.join('\n').trimEnd();
}

export function triggerCsvDownload(csvContent: string, filename = 'filesure-cin-llpin-results.csv'): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Delay revocation slightly to ensure download starts in all browsers
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
