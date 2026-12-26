import { BookOpen, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useId, useState } from 'react';
import { ALL_COMPANY_TYPE_LIST } from '../data/companyTypes';
import { ALL_STATE_CODE_LIST } from '../data/stateCodes';
import { MIN_INCORPORATION_YEAR } from '../lib/cinValidator';

const CIN_SEGMENTS = [
  { pos: '1', example: 'L', field: 'Listing status', detail: 'L = Listed, U = Unlisted' },
  { pos: '2–6', example: '17110', field: 'Industry code', detail: '5-digit NIC classification code' },
  { pos: '7–8', example: 'MH', field: 'State / UT code', detail: 'Recognised ROC jurisdiction code' },
  {
    pos: '9–12',
    example: '1973',
    field: 'Incorporation year',
    detail: `4 digits (${MIN_INCORPORATION_YEAR} to current year)`,
  },
  {
    pos: '13–15',
    example: 'PLC',
    field: 'Company type',
    detail: '3-letter MCA classification code',
  },
  {
    pos: '16–21',
    example: '019786',
    field: 'Registration number',
    detail: '6-digit serial number (leading zeros preserved)',
  },
];

export function ValidationGuide() {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <section
      id="validation-guide"
      aria-labelledby="validation-guide-heading"
      className="rounded-xl border border-slate-200 bg-white shadow-card"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className="focus-ring flex w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-left transition-colors hover:bg-slate-50/70 sm:px-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="validation-guide-heading" className="text-sm font-semibold text-navy-900 sm:text-base">
              How validation works
            </h2>
            <p className="text-xs text-slate-600">
              CIN 6-part structure, LLPIN format, recognised codes, and important limitations
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div id={contentId} className="border-t border-slate-100 px-5 pb-6 pt-5 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                CIN Structure (21 characters)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Example:{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-medium text-navy-900">
                  L17110MH1973PLC019786
                </code>
                . Each segment is validated independently; listing status is never inferred from
                company type.
              </p>

              <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Positions</th>
                      <th className="px-3 py-2 font-semibold">Sample</th>
                      <th className="px-3 py-2 font-semibold">Field</th>
                      <th className="px-3 py-2 font-semibold">Rule</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {CIN_SEGMENTS.map((seg) => (
                      <tr key={seg.pos}>
                        <td className="whitespace-nowrap px-3 py-2 tabular-nums text-slate-600">
                          {seg.pos}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-navy-900">
                          {seg.example}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-800">
                          {seg.field}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{seg.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-navy-900">
                  LLPIN Format (8 characters)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Standard domestic LLPINs follow the pattern{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-medium text-navy-900">
                    AAA-1234
                  </code>
                  : three ASCII letters, one hyphen, and four ASCII digits. Unlike a CIN, an LLPIN
                  is a sequential identifier and does <strong className="font-semibold">not</strong>{' '}
                  encode state, incorporation year, industry, or listing status.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-900">Format check vs. MCA verification</p>
                    <p className="mt-1">
                      This utility validates identifier structure and decodes encoded fields using
                      recognised government and compliance mappings ({ALL_STATE_CODE_LIST.length}{' '}
                      state/UT/historical/regional CIN codes and {ALL_COMPANY_TYPE_LIST.length}{' '}
                      company classifications). A <strong>Valid format</strong> result does not
                      confirm that an entity exists, is active, or is approved by the Ministry of
                      Corporate Affairs (MCA). Official status always requires MCA records.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Supported company classifications ({ALL_COMPANY_TYPE_LIST.length})
                </h3>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {ALL_COMPANY_TYPE_LIST.map((ct) => (
                    <div
                      key={ct.code}
                      className="flex items-baseline gap-2 rounded border border-slate-100 bg-slate-50/60 px-2.5 py-1.5 text-xs"
                    >
                      <code className="font-mono font-semibold text-navy-900">{ct.code}</code>
                      <span className="text-slate-600">{ct.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Recognised CIN state, UT, historical &amp; regional codes ({ALL_STATE_CODE_LIST.length})
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {ALL_STATE_CODE_LIST.map((st) => (
                <div
                  key={st.code}
                  title={st.note ?? st.name}
                  className="flex items-baseline gap-1.5 rounded border border-slate-100 bg-slate-50/60 px-2 py-1 text-[11px]"
                >
                  <code className="font-mono font-semibold text-navy-900">{st.code}</code>
                  <span className="truncate text-slate-600">{st.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
