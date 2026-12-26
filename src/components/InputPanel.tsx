import { AlertCircle, CheckSquare, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { type KeyboardEvent, useId } from 'react';
import { countNonEmptyLines, MAX_IDENTIFIERS, MAX_INPUT_CHARS } from '../lib/inputParser';

export const EXAMPLE_IDENTIFIERS = [
  'L17110MH1973PLC019786',
  'U72900KA2020PTC134567',
  'AAA-1234',
].join('\n');

interface InputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onCheck: () => void;
  onClear: () => void;
  onLoadExamples: () => void;
  error: string | null;
  hasResults: boolean;
}

export function InputPanel({
  value,
  onChange,
  onCheck,
  onClear,
  onLoadExamples,
  error,
  hasResults,
}: InputPanelProps) {
  const textareaId = useId();
  const helperId = useId();
  const errorId = useId();

  const nonEmptyCount = countNonEmptyLines(value);
  const charCount = value.length;
  const isOverItemLimit = nonEmptyCount > MAX_IDENTIFIERS;
  const isOverCharLimit = charCount > MAX_INPUT_CHARS;
  const isEmpty = nonEmptyCount === 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !isEmpty) {
      event.preventDefault();
      onCheck();
    }
  };

  return (
    <section
      aria-labelledby="input-panel-heading"
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-card sm:p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="input-panel-heading" className="text-base font-semibold text-navy-900">
            Enter identification numbers
          </h2>
          <p id={helperId} className="mt-1 text-sm text-slate-600">
            Paste one CIN or LLPIN per line.
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadExamples}
          className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-800 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
          Load examples
        </button>
      </div>

      <div className="mt-4">
        <label htmlFor={textareaId} className="sr-only">
          CIN and LLPIN identifiers, one per line
        </label>
        <textarea
          id={textareaId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={11}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="characters"
          aria-describedby={error ? `${helperId} ${errorId}` : helperId}
          aria-invalid={Boolean(error) || isOverItemLimit || isOverCharLimit}
          placeholder={`L17110MH1973PLC019786\nU72900KA2020PTC134567\nAAA-1234`}
          className={`focus-ring block w-full resize-y rounded-lg border bg-slate-50/40 px-3.5 py-3 font-mono text-[13px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors sm:text-sm ${
            error || isOverItemLimit || isOverCharLimit
              ? 'border-rose-300 bg-rose-50/20 focus-visible:ring-rose-500'
              : 'border-slate-300 hover:border-slate-400 focus:border-teal-600 focus:bg-white'
          }`}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span
          className={`tabular-nums font-medium ${isOverItemLimit ? 'text-rose-700' : 'text-slate-600'}`}
          data-testid="live-line-count"
        >
          {nonEmptyCount.toLocaleString('en-IN')} / {MAX_IDENTIFIERS.toLocaleString('en-IN')}{' '}
          {nonEmptyCount === 1 ? 'identifier' : 'identifiers'}
        </span>
        <span className={`tabular-nums ${isOverCharLimit ? 'font-medium text-rose-700' : ''}`}>
          {charCount.toLocaleString('en-IN')} / {MAX_INPUT_CHARS.toLocaleString('en-IN')} chars
        </span>
      </div>

      {error && (
        <div
          id={errorId}
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onClear}
          disabled={value.length === 0 && !hasResults && !error}
          className="focus-ring inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Clear
        </button>

        <button
          type="button"
          onClick={onCheck}
          disabled={isEmpty}
          className="focus-ring inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800 active:bg-navy-950 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 sm:flex-initial"
        >
          <CheckSquare className="h-4 w-4" aria-hidden="true" />
          Check identifiers
        </button>
      </div>

      <p className="mt-3 text-center text-[11px] text-slate-500 sm:text-right">
        Tip: Press{' '}
        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-700">
          Ctrl
        </kbd>{' '}
        +{' '}
        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-700">
          Enter
        </kbd>{' '}
        (or{' '}
        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-700">
          ⌘
        </kbd>{' '}
        +{' '}
        <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-700">
          Enter
        </kbd>
        ) to validate.
      </p>
    </section>
  );
}
