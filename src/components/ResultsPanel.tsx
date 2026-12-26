import {
  AlertTriangle,
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Download,
  FileSearch,
  Filter,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatResultsAsText, generateCsv, triggerCsvDownload } from '../lib/export';
import type { BatchValidationResult, StatusFilter } from '../lib/types';
import { ResultCard } from './ResultCard';
import { Summary } from './Summary';

interface ResultsPanelProps {
  batch: BatchValidationResult | null;
  filter: StatusFilter;
  onFilterChange: (filter: StatusFilter) => void;
  isStale: boolean;
  announcement: string;
}

export function ResultsPanel({
  batch,
  filter,
  onFilterChange,
  isStale,
  announcement,
}: ResultsPanelProps) {
  const [expandedLines, setExpandedLines] = useState<Set<number>>(new Set());
  const [copyFeedback, setCopyFeedback] = useState<{ status: 'idle' | 'ok' | 'error'; message: string }>({
    status: 'idle',
    message: '',
  });
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);

  // When a new check runs, expand items automatically when the list is small (<= 5)
  // so single/few checks feel immediately informative, and collapse larger batches.
  useEffect(() => {
    if (!batch) {
      setExpandedLines(new Set());
      setCopyFeedback({ status: 'idle', message: '' });
      setCsvFeedback(null);
      return;
    }

    if (batch.results.length <= 5) {
      setExpandedLines(new Set(batch.results.map((r) => r.lineNumber)));
    } else {
      setExpandedLines(new Set());
    }
    setCopyFeedback({ status: 'idle', message: '' });
    setCsvFeedback(null);
  }, [batch]);

  const filteredResults = batch
    ? batch.results.filter((r) => {
        if (filter === 'all') return true;
        return r.status === filter;
      })
    : [];

  const allFilteredExpanded =
    filteredResults.length > 0 && filteredResults.every((r) => expandedLines.has(r.lineNumber));

  const handleToggleLine = (lineNumber: number) => {
    setExpandedLines((prev) => {
      const next = new Set(prev);
      if (next.has(lineNumber)) next.delete(lineNumber);
      else next.add(lineNumber);
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (allFilteredExpanded) {
      setExpandedLines((prev) => {
        const next = new Set(prev);
        for (const r of filteredResults) next.delete(r.lineNumber);
        return next;
      });
    } else {
      setExpandedLines((prev) => {
        const next = new Set(prev);
        for (const r of filteredResults) next.add(r.lineNumber);
        return next;
      });
    }
  };

  const handleCopy = async () => {
    if (!batch || batch.results.length === 0) return;

    const text = formatResultsAsText(batch.results);
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopyFeedback({ status: 'ok', message: 'Copied all checked results to clipboard.' });
      window.setTimeout(() => setCopyFeedback({ status: 'idle', message: '' }), 3500);
    } catch {
      setCopyFeedback({
        status: 'error',
        message: 'Could not access clipboard. Check browser permissions or download CSV instead.',
      });
    }
  };

  const handleDownloadCsv = () => {
    if (!batch || batch.results.length === 0) return;

    try {
      const csv = generateCsv(batch.results);
      triggerCsvDownload(csv);
      setCsvFeedback(
        `Downloaded CSV with all ${batch.results.length.toLocaleString('en-IN')} checked results.`,
      );
      window.setTimeout(() => setCsvFeedback(null), 4000);
    } catch {
      setCsvFeedback('Could not generate CSV download in this browser.');
    }
  };

  return (
    <section
      aria-labelledby="results-panel-heading"
      className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:p-6"
    >
      {/* Screen-reader live region for completion announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="results-panel-heading" className="text-base font-semibold text-navy-900">
          Validation results
        </h2>
        {batch && (
          <span className="text-xs text-slate-500">
            {isStale ? 'Previous results' : 'Current batch'}
          </span>
        )}
      </div>

      {!batch ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
            <FileSearch className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-navy-900">No identifiers checked yet</h3>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-600">
            Paste one or more Indian CINs or LLPINs on the left and click{' '}
            <strong className="font-semibold text-slate-800">Check identifiers</strong>, or load the
            sample set to preview decoded output.
          </p>
          <p className="mt-4 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500">
            All checks run locally in your browser. Format validation only.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {isStale && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              <span>
                Input has changed since this check. Showing previous results — click{' '}
                <strong className="font-semibold">Check identifiers</strong> to validate the updated
                input.
              </span>
            </div>
          )}

          <Summary summary={batch.summary} isStale={isStale} />

          {batch.summary.duplicates > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                {batch.summary.duplicates.toLocaleString('en-IN')} duplicate{' '}
                {batch.summary.duplicates === 1 ? 'entry' : 'entries'} detected. Duplicates remain
                visible and keep their validation status.
              </span>
            </div>
          )}

          {/* Filter and Export Toolbar */}
          <div className="flex flex-col gap-3 border-y border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Filter results by status"
              className="inline-flex w-full rounded-lg border border-slate-200 bg-slate-50 p-1 sm:w-auto"
            >
              {(
                [
                  { id: 'all', label: 'All', count: batch.summary.total },
                  { id: 'valid', label: 'Valid', count: batch.summary.valid },
                  { id: 'invalid', label: 'Invalid', count: batch.summary.invalid },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onFilterChange(tab.id)}
                    className={`focus-ring flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:flex-initial ${
                      active
                        ? 'bg-white text-navy-900 shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-navy-900 text-white' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleExpandAll}
                disabled={filteredResults.length === 0}
                className="focus-ring inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {allFilteredExpanded ? (
                  <>
                    <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Collapse all
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    Expand all
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="focus-ring inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-navy-900"
                title="Copies all checked results as readable text"
              >
                {copyFeedback.status === 'ok' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copyFeedback.status === 'ok' ? 'Copied' : 'Copy results'}
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="focus-ring inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100"
                title="Downloads a CSV of all checked results regardless of active filter"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download CSV
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Copy and CSV export include all {batch.summary.total.toLocaleString('en-IN')} checked
            results regardless of the active filter. Leading zeros are preserved in CSV text;
            spreadsheet apps may reformat numeric columns unless imported as text.
          </p>

          {(copyFeedback.message || csvFeedback) && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-md border px-3 py-2 text-xs ${
                copyFeedback.status === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {copyFeedback.message || csvFeedback}
            </div>
          )}

          {/* Result cards list */}
          {filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center">
              <Filter className="h-5 w-5 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No {filter === 'valid' ? 'valid format' : 'invalid format'} identifiers in this
                batch
              </p>
              <button
                type="button"
                onClick={() => onFilterChange('all')}
                className="focus-ring mt-3 rounded-md px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50"
              >
                Show all {batch.summary.total} results
              </button>
            </div>
          ) : (
            <div className="space-y-2.5" data-testid="results-list">
              {filteredResults.map((result) => (
                <ResultCard
                  key={`${result.lineNumber}-${result.normalisedInput}`}
                  result={result}
                  expanded={expandedLines.has(result.lineNumber)}
                  onToggle={() => handleToggleLine(result.lineNumber)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
