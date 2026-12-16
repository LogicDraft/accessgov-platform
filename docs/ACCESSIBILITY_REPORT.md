# AccessGov — Before & After WCAG 2.2 AA Accessibility Report

**Source Portal Inspected:** `https://sevasindhu.karnataka.gov.in/` (redirects to `https://sevaone.karnataka.gov.in/`)  
**Audit Date:** 16 December 2026  
**Automated Engine:** `axe-core` v4.10.3 via Playwright (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`)

---

## 1. Before vs. After Summary

| Page / Route | Live Site Violations (Before) | Reconstructed Violations (After) | Live Passes | Reconstructed Passes |
| :--- | :---: | :---: | :---: | :---: |
| `/` (Home) | 1 | **0** | 43 | 44 |
| `/about` | 2 | **0** | 40 | 43 |
| `/departments` | 2 | **0** | 41 | 44 |
| `/faq` | 2 | **0** | 41 | 42 |
| `/feedback` | 2 | **0** | 42 | 45 |
| `/privacy-policy` | 2 | **0** | 38 | 41 |
| `/promotions` | 4 | **0** | 40 | 41 |
| Module A (`Scanner`) | — | **0** | — | 33 |
| Issue Register (`Audit`) | — | **0** | — | 30 |

---

## 2. Accessibility Issue Register

| ID | Page(s) | Original Problem | WCAG Criterion | Severity | Implemented Fix | Verification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `color-contrast` | All 7 live routes | `.promo-campaign-link > span` (`#c9510c` on `#fff7ed`, 12px) had 4.23:1 contrast (< 4.5:1) | 1.4.3 Contrast (Minimum) (AA) | Serious | Updated foreground to `#9a3412` on `#fff7ed` (7.05:1 ratio) | Automatically verified (`axe-core`: 0 violations) |
| `landmark-unique` | 6 live subpages | `.mobile-drawer__nav` lacked a unique `aria-label` alongside primary `<nav>` | 1.3.1 / Best Practice | Moderate | Added `aria-label="Primary navigation"` and `aria-label="Mobile navigation"` (only mounted when open) | Automatically verified (`axe-core`: 0 violations) |
| `aria-allowed-role` | `/promotions` | `<article role="button" tabindex="0">` used an invalid ARIA role on `<article>` | 4.1.2 Name, Role, Value (A) | Minor | Replaced with semantic `<article>` containing a native `<button type="button">` | Automatically verified (`axe-core`: 0 violations) |
| `label-content-name-mismatch` | `/promotions` | `aria-label` on card excluded visible category/description text | 2.5.3 Label in Name (A) | Serious | Removed overriding `aria-label`; native button accessible name matches visible text | Automatically verified (`axe-core`: 0 violations) |
| `manual-search-label` | `/`, `/departments` | Search inputs relied on `placeholder` without `<label>` | 3.3.2 / 1.3.1 (A) | Serious | Added explicit `<label htmlFor="...">` for all search and feedback form fields | Automatically verified + DOM check |
| `manual-keyboard-dropdowns` | Header nav | Dropdown menus needed `aria-expanded`, Escape dismissal, and visible focus rings | 2.1.1 / 2.4.7 (A/AA) | Serious | Implemented keyboard-accessible dropdowns with `Escape` close and `3px solid #e48625` focus outlines | Manually verified via keyboard navigation |

---

## 3. Responsive & Motion Verification

Tested across `1440×900`, `1366×768`, `768×1024`, `390×844`, and `360×800` viewports:
- **Horizontal Overflow:** `scrollWidth <= innerWidth` passed on all 5 viewports.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables smooth scrolling and CSS animations/transitions.

> **Disclaimer:** Zero automated `axe-core` violations do not constitute full WCAG 2.2 AA conformance. Screen-reader walkthroughs (NVDA/JAWS/VoiceOver), cognitive load evaluation, and real citizen task testing remain required.
