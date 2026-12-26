import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <p>
              Checks identifier structure and encoded fields. Official registration and current
              company status require MCA records.
            </p>
          </div>
          <p className="shrink-0 text-xs text-slate-500">
            FileSure · Client-side utility · No official MCA affiliation
          </p>
        </div>
      </div>
    </footer>
  );
}
