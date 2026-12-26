# FileSure — CIN & LLPIN Checker

A clean, browser-based compliance utility for validating and decoding Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

> **Transparency note:** Checks identifier structure and encoded fields only. Official registration and current company status require Ministry of Corporate Affairs (MCA) records. No official MCA affiliation is claimed.

---

## Live Deployment & Repository

- **Live URL:** _Pending public Vercel deployment (not yet deployed)_
- **GitHub Repository:** _Pending public repository creation (`filesure-cin-checker`)_

---

## Features

- **Pure TypeScript validation engine** — Zero backend, zero database, zero paid APIs, and zero login required. All processing happens directly in the visitor's browser.
- **Independent 6-part CIN validation** — Checks exact 21-character length, listing prefix (`L`/`U`), 5-digit industry code, state/UT/historical/regional code (41 codes), 4-digit incorporation year (`1850` to dynamic current year), company type code (12 codes), and 6-digit registration number (leading zeros preserved).
- **Decoupled listing status** — Never assumes public limited companies (`PLC`) are listed.
- **LLPIN format validation** — Validates standard `AAA-1234` format with component-level error messages and explicitly marks unavailable fields as `Not applicable` / `Not encoded`.
- **Bulk input processing** — Supports mixed CINs and LLPINs (up to 1,000 identifiers / 100,000 characters), normalises case, handles Windows & Unix line endings, ignores blank lines, preserves original line numbers and input order, flags duplicates with warnings, and never silently truncates or mutates internal spaces.
- **Stale results protection** — Clearly labels previous results when input changes after checking.
- **Safe exports** — Copy all checked results as readable text (with graceful clipboard fallback) or download RFC 4180 CSV with spreadsheet formula-injection protection.
- **Accessible & responsive UI** — Deep navy & teal SaaS design built with Tailwind CSS, Inter typography, keyboard shortcuts (`Ctrl+Enter` / `⌘+Enter`), screen-reader live regions, text-plus-colour status badges, and mobile-first layout tested down to 375px.

---

## Tech Stack

- **Frontend:** React 18, TypeScript (strict), Vite 6, Tailwind CSS 3, Lucide React
- **Validation:** Pure TypeScript modules independent of React
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`
- **Deployment Target:** GitHub + Vercel (static HTTPS build)

---

## CIN & LLPIN Structure

### CIN (21 characters)

Example: `L17110MH1973PLC019786`

| Positions | Value | Meaning |
| --- | --- | --- |
| 1 | `L` | Listing status (`L` = Listed, `U` = Unlisted) |
| 2–6 | `17110` | 5-digit industry classification (NIC) code |
| 7–8 | `MH` | State / UT / RoC jurisdiction code (`Maharashtra`) |
| 9–12 | `1973` | 4-digit incorporation year (`1850`–current year) |
| 13–15 | `PLC` | 3-letter company classification (`Public limited company`) |
| 16–21 | `019786` | 6-digit registration number (leading zeros preserved) |

### LLPIN (8 characters)

Example: `AAA-1234` (`^[A-Z]{3}-[0-9]{4}$`)

- 3 ASCII letters + hyphen + 4 ASCII digits.
- Does **not** encode state, incorporation year, industry, or listing status.

See [`docs/validation-rules.md`](docs/validation-rules.md) for all **41 recognised state/UT/historical/regional codes**, **12 company type classifications**, source conflict resolutions (including `FLC`, `CT` vs `CG`, `UR`/`UT`, `OR`/`OD`, `TG`/`TS`, `TZ`, `LA`, `DN`/`DD`, and `NPL`/Section 8 context), and research citations.

---

## Getting Started

```bash
npm install
npm run dev
```

### Commands

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start Vite development server |
| `npm run test` | Run Vitest automated test suite |
| `npm run typecheck` | Run TypeScript compiler type check |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Project Structure

```text
filesure-cin-checker/
  src/
    components/
      Header.tsx
      InputPanel.tsx
      ResultsPanel.tsx
      ResultCard.tsx
      Summary.tsx
      StatusBadge.tsx
      ValidationGuide.tsx
      Footer.tsx
    data/
      stateCodes.ts
      companyTypes.ts
    lib/
      types.ts
      cinValidator.ts
      llpinValidator.ts
      inputParser.ts
      validator.ts
      export.ts
    tests/
      setup.ts
      validator.test.ts
      inputParser.test.ts
      export.test.ts
      App.test.tsx
    App.tsx
    main.tsx
    index.css
  public/
    favicon.svg
  docs/
    validation-rules.md
    testing.md
  ai-chats/
    README.md
  vercel.json
  vite.config.ts
  tsconfig.json
  package.json
```

---

## Deployment (GitHub + Vercel)

Configured via [`vercel.json`](vercel.json):
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

### Manual deployment steps

1. Create a public GitHub repository named `filesure-cin-checker`.
2. Push this project directory to the repository (`main` branch).
3. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
4. Import the `filesure-cin-checker` GitHub repository.
5. Keep defaults (`Vite`, `npm run build`, `dist`) and click **Deploy**.
6. Verify the generated `https://*.vercel.app` URL works without login on desktop and mobile.
7. Update the **Live Deployment & Repository** links at the top of this README with the real URLs.

---

## Research Sources

- [Annual Survey of Industries (ASI) Instruction Manual — DES Delhi / MoSPI](https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf)
- [CIN Number Format & Decode Example — Ujjivan Small Finance Bank](https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example)
- [State Codes & CIN Format — CS Pratik K Shah](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/)

---

## Known Limitations

- Validates **format and encoded code mappings only**; does not query live MCA APIs or verify entity existence, directors, company name, or active/struck-off status.
- Does not cover Foreign LLP Identification Numbers (FLLPIN) or Foreign Company Registration Numbers (FCRN).
- CSV exports preserve leading zeros verbatim in raw text, but spreadsheet applications like Excel may strip leading zeros when opened directly instead of imported as text.
- AI chat exports are not fabricated; add real exported transcripts in [`ai-chats/`](ai-chats/README.md).
