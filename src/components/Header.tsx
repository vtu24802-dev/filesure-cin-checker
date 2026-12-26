export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#checker"
          className="focus-ring flex items-center gap-3 rounded-lg pr-2 transition-opacity hover:opacity-90"
        >
          {/* Custom document + checkmark brand mark — independent compliance utility, no MCA affiliation */}
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="36" height="36" rx="8" fill="#0F2544" />
            <path
              d="M11 8.5h9.5l5 5V26a1.5 1.5 0 0 1-1.5 1.5H11A1.5 1.5 0 0 1 9.5 26V10A1.5 1.5 0 0 1 11 8.5Z"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M20 8.5v5.5h5.5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="m13.5 20 2.8 2.8 5.7-5.8"
              stroke="#2DD4BF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="flex flex-col leading-tight">
            <span className="text-[17px] font-bold tracking-tight text-navy-900">FileSure</span>
            <span className="text-[11px] font-medium text-slate-500">CIN &amp; LLPIN Checker</span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#checker"
            className="focus-ring rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900 sm:px-3"
          >
            Checker
          </a>
          <a
            href="#validation-guide"
            className="focus-ring rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900 sm:px-3"
          >
            How it works
          </a>
          <span className="ml-1 hidden items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600" aria-hidden="true" />
            Browser-only
          </span>
        </nav>
      </div>
    </header>
  );
}
