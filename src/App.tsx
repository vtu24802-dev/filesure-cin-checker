import { useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { EXAMPLE_IDENTIFIERS, InputPanel } from './components/InputPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { ValidationGuide } from './components/ValidationGuide';
import { parseIdentifierInput } from './lib/inputParser';
import type { BatchValidationResult, StatusFilter } from './lib/types';
import { validateBatch } from './lib/validator';

export default function App() {
  const [rawInput, setRawInput] = useState('');
  const [lastCheckedInput, setLastCheckedInput] = useState<string | null>(null);
  const [batch, setBatch] = useState<BatchValidationResult | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [announcement, setAnnouncement] = useState('');

  const isStale = batch !== null && lastCheckedInput !== null && rawInput !== lastCheckedInput;

  const handleInputChange = (nextValue: string) => {
    setRawInput(nextValue);
    if (inputError) {
      setInputError(null);
    }
  };

  const handleCheck = () => {
    const parsed = parseIdentifierInput(rawInput);

    if (!parsed.ok) {
      setInputError(parsed.error);
      setAnnouncement(parsed.error);
      return;
    }

    if (parsed.lines.length === 0) {
      setInputError('Enter at least one CIN or LLPIN to check.');
      setAnnouncement('Enter at least one CIN or LLPIN to check.');
      return;
    }

    setInputError(null);
    const result = validateBatch(parsed.lines);
    setBatch(result);
    setLastCheckedInput(rawInput);
    setFilter('all');
    setAnnouncement(
      `Validation complete. ${result.summary.total} checked: ${result.summary.valid} valid format, ${result.summary.invalid} invalid format${
        result.summary.duplicates > 0 ? `, ${result.summary.duplicates} duplicates` : ''
      }.`,
    );
  };

  const handleClear = () => {
    setRawInput('');
    setLastCheckedInput(null);
    setBatch(null);
    setInputError(null);
    setFilter('all');
    setAnnouncement('Cleared input and results.');
  };

  const handleLoadExamples = () => {
    setRawInput(EXAMPLE_IDENTIFIERS);
    setInputError(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f9]">
      <Header />

      <main id="checker" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Page Heading */}
        <div className="mb-6 sm:mb-7">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            CIN &amp; LLPIN Checker
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-[15px]">
            Validate and decode Indian company and LLP identification numbers in seconds.
          </p>
        </div>

        {/* Two-column desktop workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 xl:col-span-4">
            <InputPanel
              value={rawInput}
              onChange={handleInputChange}
              onCheck={handleCheck}
              onClear={handleClear}
              onLoadExamples={handleLoadExamples}
              error={inputError}
              hasResults={batch !== null}
            />
          </div>

          <div className="min-w-0 lg:col-span-7 xl:col-span-8">
            <ResultsPanel
              batch={batch}
              filter={filter}
              onFilterChange={setFilter}
              isStale={isStale}
              announcement={announcement}
            />
          </div>
        </div>

        {/* Discreet transparency note + expandable guide */}
        <div className="mt-8 space-y-4">
          <ValidationGuide />
        </div>
      </main>

      <Footer />
    </div>
  );
}
