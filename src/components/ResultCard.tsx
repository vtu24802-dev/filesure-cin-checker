import { AlertTriangle, ChevronDown, ChevronUp, Info, XCircle } from 'lucide-react';
import { useId } from 'react';
import type { ValidationResult } from '../lib/types';
import { StatusBadge } from './StatusBadge';

interface ResultCardProps {
  result: ValidationResult;
  expanded: boolean;
  onToggle: () => void;
}

function buildCompactSummary(result: ValidationResult): string {
  if (result.status === 'invalid') {
    return result.errors[0] ?? 'Format validation failed.';
  }

  if (result.identifierKind === 'CIN') {
    return [
      result.decoded.listingStatus,
      result.decoded.stateName,
      result.decoded.incorporationYear,
      result.decoded.companyTypeName,
    ].join(' · ');
  }

  return 'Limited Liability Partnership · Sequential identifier';
}

interface DetailFieldProps {
  label: string;
  value: string;
  mono?: boolean;
  note?: string;
}

function DetailField({ label, value, mono = false, note }: DetailFieldProps) {
  return (
    <div className="min-w-0 rounded-md border border-slate-100 bg-slate-50/70 px-3 py-2">
      <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd
        className={`mt-0.5 break-words text-sm font-medium text-slate-900 ${
          mono ? 'font-mono tracking-tight' : ''
        }`}
      >
        {value}
      </dd>
      {note && <p className="mt-1 text-[11px] leading-snug text-slate-500">{note}</p>}
    </div>
  );
}

export function ResultCard({ result, expanded, onToggle }: ResultCardProps) {
  const detailsId = useId();
  const isValid = result.status === 'valid';
  const showOriginalDiff = result.originalInput !== result.normalisedInput;
  const compactSummary = buildCompactSummary(result);

  const borderClass = isValid
    ? result.isDuplicate
      ? 'border-amber-200 hover:border-amber-300'
      : 'border-slate-200 hover:border-emerald-300'
    : 'border-rose-200 hover:border-rose-300';

  const accentBarClass = isValid
    ? result.isDuplicate
      ? 'bg-amber-400'
      : 'bg-emerald-500'
    : 'bg-rose-500';

  return (
    <article
      className={`relative overflow-hidden rounded-lg border bg-white shadow-sm transition-colors ${borderClass}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 ${accentBarClass}`}
      />

      <div className="pl-4 pr-3 py-3 sm:pl-5 sm:pr-4 sm:py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span
                className="inline-flex shrink-0 items-center rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-slate-600"
                title={`Original line ${result.lineNumber}`}
              >
                L{result.lineNumber}
              </span>

              <span
                className="min-w-0 break-all font-mono text-sm font-semibold text-navy-900 sm:text-[15px]"
                title={result.normalisedInput}
              >
                {result.normalisedInput}
              </span>

              <StatusBadge variant={isValid ? 'valid' : 'invalid'} />

              <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {result.entityType}
              </span>

              {result.isDuplicate && (
                <StatusBadge
                  variant="duplicate"
                  label={`Duplicate of L${result.duplicateOfLine ?? '?'}`}
                />
              )}
            </div>

            <p
              className={`mt-1.5 break-words text-xs leading-relaxed sm:text-[13px] ${
                isValid ? 'text-slate-600' : 'text-rose-700'
              }`}
            >
              {compactSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={
              expanded
                ? `Collapse details for line ${result.lineNumber}`
                : `Expand details for line ${result.lineNumber}`
            }
            className="focus-ring inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900"
          >
            <span className="hidden sm:inline">{expanded ? 'Hide' : 'Details'}</span>
            {expanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {expanded && (
          <div id={detailsId} className="mt-3.5 border-t border-slate-100 pt-3.5">
            {showOriginalDiff && (
              <div className="mb-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
                <span className="font-medium text-slate-600">Original input: </span>
                <span className="break-all font-mono text-slate-900">{result.originalInput}</span>
              </div>
            )}

            {result.warnings.length > 0 && (
              <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
                <ul className="space-y-1 text-xs text-amber-900">
                  {result.warnings.map((warning, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <span>{warning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.errors.length > 0 && (
              <div className="mb-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5">
                <p className="mb-1.5 text-xs font-semibold text-rose-800">
                  Validation errors ({result.errors.length})
                </p>
                <ul className="space-y-1.5 text-xs text-rose-800">
                  {result.errors.map((err, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <XCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                      <span className="break-words">{err}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isValid ? (
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                <DetailField label="Entity type" value={result.entityType} />
                <DetailField label="Listing status" value={result.decoded.listingStatus} />
                <DetailField
                  label="State / UT"
                  value={
                    result.identifierKind === 'CIN'
                      ? `${result.decoded.stateName} (${result.decoded.stateCode})`
                      : result.decoded.stateName
                  }
                  note={result.decoded.stateNote}
                />
                <DetailField
                  label="Incorporation year"
                  value={result.decoded.incorporationYear}
                  mono={result.identifierKind === 'CIN'}
                />
                <DetailField
                  label="Company type"
                  value={
                    result.identifierKind === 'CIN'
                      ? `${result.decoded.companyTypeName} (${result.decoded.companyTypeCode})`
                      : result.decoded.companyTypeName
                  }
                  note={result.decoded.companyTypeNote}
                />
                {result.identifierKind === 'CIN' ? (
                  <>
                    <DetailField
                      label="Industry code (NIC)"
                      value={result.decoded.industryCode}
                      mono
                    />
                    <DetailField
                      label="Registration number"
                      value={result.decoded.registrationNumber}
                      mono
                    />
                  </>
                ) : (
                  <div className="sm:col-span-2 xl:col-span-1 rounded-md border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs text-slate-600 flex items-start gap-2">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>
                      LLPIN is a sequential identifier and does not encode state, year, industry, or
                      listing status.
                    </span>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-xs text-slate-500">
                Decoded fields are not shown as authoritative because this identifier did not pass
                format validation.
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
