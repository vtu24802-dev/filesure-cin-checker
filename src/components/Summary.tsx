import type { ValidationSummary } from '../lib/types';

interface SummaryProps {
  summary: ValidationSummary;
  isStale: boolean;
}

export function Summary({ summary, isStale }: SummaryProps) {
  return (
    <div
      className={`grid grid-cols-3 gap-2.5 sm:gap-3 ${isStale ? 'opacity-75' : ''}`}
      aria-label="Validation summary"
    >
      <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2.5 sm:px-4 sm:py-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
          Total checked
        </p>
        <p
          data-testid="summary-total"
          className="mt-1 text-xl font-bold tabular-nums text-navy-900 sm:text-2xl"
        >
          {summary.total.toLocaleString('en-IN')}
        </p>
      </div>

      <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3 py-2.5 sm:px-4 sm:py-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-emerald-700 sm:text-xs">
          Valid format
        </p>
        <p
          data-testid="summary-valid"
          className="mt-1 text-xl font-bold tabular-nums text-emerald-800 sm:text-2xl"
        >
          {summary.valid.toLocaleString('en-IN')}
        </p>
      </div>

      <div className="rounded-lg border border-rose-200/80 bg-rose-50/60 px-3 py-2.5 sm:px-4 sm:py-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-rose-700 sm:text-xs">
          Invalid format
        </p>
        <p
          data-testid="summary-invalid"
          className="mt-1 text-xl font-bold tabular-nums text-rose-800 sm:text-2xl"
        >
          {summary.invalid.toLocaleString('en-IN')}
        </p>
      </div>
    </div>
  );
}
