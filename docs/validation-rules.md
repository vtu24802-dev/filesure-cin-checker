# Validation Rules & Research Documentation

This document records the researched rules, authoritative sources, conflict resolutions, and engineering decisions implemented in **FileSure — CIN & LLPIN Checker**.

> **Important limitation:** This application checks **identifier structure and encoded fields only**. A `Valid format` result does **not** prove that a company or LLP exists, is active, or is officially approved by the Ministry of Corporate Affairs (MCA). Official registration and current status require MCA records.

---

## 1. Research Sources

Starting references and corroborating government / compliance sources consulted:

1. **Annual Survey of Industries (ASI) Instruction Manual** — Ministry of Statistics and Programme Implementation (MoSPI) / Directorate of Economics & Statistics, Government of NCT of Delhi
   - `https://des.delhi.gov.in/sites/default/files/DES/generic_multiple_files/asi_instruction_manual_1.pdf`
   - Used for government classification codes (`PLC`, `PTC`, `GOI`, `SGC`, `NPL`, `FLC`, `FTC`, `ULL`, `ULT`, `GAP`, `GAT`) and CIN structure.
2. **Ujjivan Small Finance Bank — CIN Number Format & Decode Example**
   - `https://www.ujjivansfb.bank.in/banking-blogs/banking-services/cin-number-format-decode-example`
   - Used to verify 6-part positional breakdown and bank-grade decoding example (`L65110KA2016PLC142162`).
3. **CS Pratik K Shah Learning Center — State Codes & CIN Format**
   - `https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/`
   - Used to cross-reference state/UT codes and Registrar of Companies (RoC) jurisdictions.
4. **Corroborating corporate compliance & government sources**
   - Ministry of Corporate Affairs (MCA) corporate registry conventions (via public references: `taxguru.in`, `falconebiz.com`, `ddvat.gov.in`, `ewaybillgst.gov.in`, `recurclub.com`, `incorpx.io`).
   - Joint Stock Companies Act, 1850 and 1857 historical background; earliest documented surviving CIN examples (e.g., `L99999MH1863PLC000002`, incorporated 1863).

---

## 2. CIN Structure & Positional Rules

A **Corporate Identification Number (CIN)** is a 21-character alphanumeric string with six fixed-width segments:

| Segment | Positions (1-based) | Length | Rule | Example (`L17110MH1973PLC019786`) |
| --- | --- | --- | --- | --- |
| Listing status | 1 | 1 | Must be `L` (Listed) or `U` (Unlisted) | `L` → Listed |
| Industry code | 2–6 | 5 | Five ASCII digits (`0–9`); leading zeros preserved | `17110` |
| State / UT code | 7–8 | 2 | Recognised CIN state/UT/historical/regional code | `MH` → Maharashtra |
| Incorporation year | 9–12 | 4 | Four ASCII digits; `1850 ≤ year ≤ currentYear` | `1973` |
| Company type | 13–15 | 3 | Recognised 3-letter MCA company classification code | `PLC` → Public limited company |
| Registration number | 16–21 | 6 | Six ASCII digits (`0–9`); leading zeros preserved | `019786` |

### Key validation decisions

1. **Exact length check first:** If `length !== 21`, positional decoding is skipped to prevent misleading field errors caused by shifted character offsets. Only length (and internal-space presence, if any) is reported.
2. **All field errors reported when length is 21:** When length equals 21, every segment is checked independently and all failing segment errors are returned together.
3. **Listing status independent from company type:** `PLC` does **not** imply Listed (`L`). Unlisted public companies (`U...PLC...`) are valid and common in India; likewise `GOI`, `SGC`, etc. can appear with `L` or `U`.
4. **Dynamic upper year bound:** Calculated at runtime via `new Date().getFullYear()` so validation stays accurate without code edits.
5. **Minimum year restriction (`1850`):** Set to **1850** because India's first statutory company registration framework was the *Joint Stock Companies Act, 1850* (followed by the 1857 Act introducing limited liability). Active legacy companies registered in the 19th century (such as The Bombay Burmah Trading Corporation, `L99999MH1863PLC000002`, incorporated 1863) carry 1800s incorporation years. Using `1850` preserves legitimate historic registrations while rejecting implausible years (e.g., `0000`, `1234`, `1799`).
6. **ASCII digits only:** Checks use `[0-9]` rather than Unicode numeric categories.
7. **No authoritative decoding for invalid CINs:** When any segment fails, decoded fields are suppressed from the authoritative display and shown as unavailable (`—`), while exact field errors are listed.

---

## 3. State & Union Territory Code Mappings

Centralised in [`src/data/stateCodes.ts`](../src/data/stateCodes.ts). Includes 41 verified codes: the 36 standard state/UT codes plus 5 verified historical/alternative/regional RoC codes.

### Core 36 codes

| Code | State / Union Territory | Notes |
| --- | --- | --- |
| `AN` | Andaman and Nicobar Islands | Current |
| `AP` | Andhra Pradesh | Pre-2014 registrations from the Telangana region also carry `AP` |
| `AR` | Arunachal Pradesh | Current |
| `AS` | Assam | Current |
| `BR` | Bihar | Current |
| `CH` | Chandigarh | Current |
| `CT` | Chhattisgarh | Standard MCA CIN code (distinct from postal/GSTIN code `CG`) |
| `DN` | Dadra and Nagar Haveli | Historical — merged with Daman and Diu in 2020; legacy CINs retain `DN` |
| `DD` | Daman and Diu | Historical — merged with Dadra and Nagar Haveli in 2020; legacy CINs retain `DD` |
| `DL` | Delhi | Current |
| `GA` | Goa | Current |
| `GJ` | Gujarat | Current |
| `HR` | Haryana | Current |
| `HP` | Himachal Pradesh | Current |
| `JK` | Jammu and Kashmir | Pre-2019 registrations from Ladakh also carry `JK` |
| `JH` | Jharkhand | Current |
| `KA` | Karnataka | Current |
| `KL` | Kerala | Current |
| `LD` | Lakshadweep | Current |
| `MP` | Madhya Pradesh | Current |
| `MH` | Maharashtra | Current |
| `MN` | Manipur | Current |
| `ML` | Meghalaya | Current |
| `MZ` | Mizoram | Current |
| `NL` | Nagaland | Current |
| `OR` | Odisha | Historical — legacy spelling "Orissa"; newer records also use `OD` |
| `PY` | Puducherry | Current |
| `PB` | Punjab | Current |
| `RJ` | Rajasthan | Current |
| `SK` | Sikkim | Current |
| `TN` | Tamil Nadu | Current |
| `TG` | Telangana | Adopted after the 2014 bifurcation of Andhra Pradesh; `TS` also appears |
| `TR` | Tripura | Current |
| `UP` | Uttar Pradesh | Current |
| `UR` | Uttarakhand | Historical — legacy code; newer records also use `UT` |
| `WB` | West Bengal | Current |

### Additional verified historical / regional codes

| Code | Mapping | Evidence & rationale |
| --- | --- | --- |
| `UT` | Uttarakhand | Updated MCA CIN code for Uttarakhand replacing legacy `UR` in newer incorporations. |
| `TZ` | Tamil Nadu (RoC Coimbatore) | Documented regional Registrar of Companies code used specifically for Coimbatore jurisdiction within Tamil Nadu (e.g., `U72900TZ2021PTC035596`). |
| `LA` | Ladakh | Union Territory carved out of Jammu and Kashmir in 2019; older entities retain `JK`. |
| `OD` | Odisha | Updated MCA CIN code aligning with the official state name Odisha (replacing legacy `OR`). |
| `TS` | Telangana | Alternative/updated MCA CIN code seen in Telangana registrations alongside `TG`. |

### Excluded postal / tax abbreviations & conflict resolution

- **`CG` (Chhattisgarh):** Although `CG` appears in postal/GSTIN systems and on some third-party blogs, MCA CIN records consistently use **`CT`** (e.g., `U45209CT2000PTC014076`). `CG` is therefore **not** accepted as a valid CIN state code so postal abbreviations are not falsely assumed valid.

---

## 4. Company Type Classification Codes

Centralised in [`src/data/companyTypes.ts`](../src/data/companyTypes.ts).

| Code | Label | Notes & conflict resolution |
| --- | --- | --- |
| `PLC` | Public limited company | Listing status is decoded separately from position 1. |
| `PTC` | Private limited company | Standard private limited company. |
| `OPC` | One Person Company | Single-member private company introduced under the Companies Act, 2013. |
| `GOI` | Central government company | Company where the Central Government holds at least 51% paid-up share capital. |
| `SGC` | State government company | Company where one or more State Governments hold at least 51% paid-up share capital. |
| `NPL` | Not-for-profit company | Historically termed a Licence Company / Section 25 company under the Companies Act, 1956; corresponds to Section 8 companies under the Companies Act, 2013. |
| `FLC` | Foreign public company classification | **Conflict resolved:** Some third-party blogs informally describe `FLC` as "Financial Lease Company", whereas government ASI instruction manual / MCA classification tables define `FLC` as a public limited foreign company classification alongside `FTC`. This tool follows the authoritative government manual definition. |
| `FTC` | Foreign private company classification | Private limited subsidiary or foreign company classification registered in India. |
| `ULL` | Public unlimited liability company | Public company without share-limited member liability. |
| `ULT` | Private unlimited liability company | Private company without share-limited member liability. |
| `GAP` | Public guarantee and association company | Public company limited by guarantee (General Association Public). |
| `GAT` | Private guarantee and association company | Private company limited by guarantee (General Association Private). |

Specialised structures such as **Nidhi** or **Producer** companies do not have separate 3-letter CIN codes; they use `PLC` or `PTC` based on their public/private classification.

---

## 5. LLPIN Structure & Rules

Standard domestic **Limited Liability Partnership Identification Numbers (LLPIN)** follow the 8-character format:

```text
^[A-Z]{3}-[0-9]{4}$
```

- **Characters 1–3:** Three ASCII uppercase letters (`A–Z`), assigned sequentially across rolling alphabetical blocks (`AAA`, `AAB`, ...).
- **Character 4:** Mandatory hyphen (`-`).
- **Characters 5–8:** Four ASCII digits (`0–9`).

### What LLPIN does **not** encode

Unlike a CIN, a domestic LLPIN is purely a sequential serial identifier. It does **not** encode:
- Listing status (`Not applicable`)
- State / UT (`Not encoded`)
- Incorporation year (`Not encoded`)
- Industry / NIC code (`Not encoded`)
- Registration number separate from the full LLPIN (`Not encoded`)

### Related / non-domestic variations

- **FLLPIN (Foreign LLP Identification Number):** Foreign LLPs establishing a place of business in India receive a distinct FLLPIN format on the MCA portal rather than a standard domestic `AAA-1234` LLPIN. Because FLLPIN represents a separate identifier scheme (analogous to FCRN for foreign companies), this tool strictly validates domestic LLPINs (`AAA-1234`) and flags non-matching formats clearly.

---

## 6. Bulk Input Parsing, Limits & Security

- **Whitespace:** Leading and trailing whitespace per line is trimmed; internal spaces are **never** silently removed.
- **Case normalisation:** Lowercase ASCII letters are normalised to uppercase; original trimmed input is preserved for audit display and CSV export.
- **Line endings:** Supports Unix (`\n`), Windows (`\r\n`), and legacy Mac (`\r`).
- **Blank lines:** Ignored while preserving original 1-based line numbers.
- **Duplicates:** Kept visible in original order and flagged with an amber warning (`Duplicate entry (first seen on line N).`) without altering validation status.
- **Documented limits:**
  - Maximum **1,000** non-empty identifiers.
  - Maximum **100,000** input characters.
  - Exceeding either limit produces a clear inline error; input is **never** silently truncated.
- **XSS safety:** All user input is rendered strictly as React plain text, never injected as raw HTML.
- **CSV export safety:** Values are RFC 4180 escaped. Text cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` are prefixed with a single quote (`'`) to prevent spreadsheet formula injection (OWASP CSV Injection mitigation). Leading zeros in 5-digit industry codes and 6-digit registration numbers are preserved verbatim in the CSV text; spreadsheet software such as Microsoft Excel may still auto-format numeric columns when double-clicked directly unless opened via *Import Data → Text*.
