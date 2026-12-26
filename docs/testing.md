# Testing Strategy & Verification Notes

Automated tests use **Vitest** and **React Testing Library** running in `jsdom`.

## Test suites

- [`src/tests/validator.test.ts`](../src/tests/validator.test.ts)
  - Reference CIN decoding (`L17110MH1973PLC019786`) and additional valid CINs.
  - Independent decoding of listing status vs company type (`U...PLC...`, `L...GOI...`).
  - Preservation of leading zeros in industry code and registration number.
  - Exhaustive check of **every supported state/UT/historical/regional code** (41 codes).
  - Exhaustive check of **every supported company type** (12 codes).
  - Conflict resolution check for `FLC` and historical Section 25/Section 8 note for `NPL`.
  - Rejection of unrecognised codes (`ZZ`) and non-CIN postal codes (`CG`).
  - Exact error messages for all invalid CIN examples (`L17110MH1973PLC01978`, `X17110MH1973PLC019786`, `LABCDEMH1973PLC019786`, `L17110ZZ1973PLC019786`, `L17110MHABCDPLC019786`, `L17110MH1973XYZ019786`, `L17110MH1973PLC01978A`).
  - Multi-error reporting when length is 21, and skipped positional decoding when length ≠ 21.
  - Dynamic current-year upper bound and `1850` minimum year boundary.
  - Valid and invalid LLPINs (`AAA-1234`, `ACR-0527`, `AAA1234`, `AA-1234`, `AAA-12X4`, `AAA-12345`, `123-4567`).
  - Ambiguous, special-character, and HTML-like inputs without entity-type fabrication.

- [`src/tests/inputParser.test.ts`](../src/tests/inputParser.test.ts)
  - Empty and whitespace-only input.
  - Windows (`\r\n`) and Unix (`\n`) line endings.
  - Blank line skipping with preserved original line numbers.
  - Preservation of internal spaces and punctuation.
  - Duplicate detection keeping all occurrences visible in input order.
  - Enforcement of `1,000` identifier and `100,000` character limits without silent truncation.

- [`src/tests/export.test.ts`](../src/tests/export.test.ts)
  - Spreadsheet formula injection neutralisation (`=`, `+`, `-`, `@`, `\t`, `\r`).
  - RFC 4180 CSV escaping for commas, quotes, and newlines.
  - Full CSV column output, leading zeros preservation, and duplicate indicator.
  - Plain-text clipboard output formatting including disclaimer.

- [`src/tests/App.test.tsx`](../src/tests/App.test.tsx)
  - Disabled Check button on empty/whitespace-only input.
  - Load examples only on click, mixed batch validation, summary counts, status filtering, empty filter state, and Clear/reset.
  - Stale results warning when input changes after checking.
  - Safe plain-text rendering of HTML-like input (`<img src=x onerror=alert(1)>`).
  - `Ctrl+Enter` keyboard shortcut.
  - Accessible expand/collapse toggle for "How validation works".

## Running tests locally

```bash
npm test
npm run typecheck
npm run build
```

## Responsive breakpoints checklist

Verify the rendered app in a browser at:
- `375px` (mobile) — vertical stacked layout, no horizontal page overflow, touch-friendly controls.
- `768px` (tablet) — readable cards and wrapping toolbar.
- `1280px` (laptop) — balanced two-column workspace.
- `1440px` (desktop) — comfortable reading width and sticky input panel.
