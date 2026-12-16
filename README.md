# AccessGov — Accessible Government Website Reconstruction & Scanner

AccessGov is a dual-module web accessibility platform featuring:

1. **Module A — Accessibility Scanner:** Scans any public URL using **Playwright** and **axe-core** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`), displays severity-prioritised violations with affected HTML selectors and remediation guidance, and exports reports in **JSON** and **Markdown (`.md`)**.
2. **Module B — Accessible Seva One (Seva Sindhu) Reconstruction:** A faithful, WCAG 2.2 AA–improved reconstruction of the Government of Karnataka's citizen services portal (`https://sevasindhu.karnataka.gov.in/` → `https://sevaone.karnataka.gov.in/`), preserving its visual identity, public content, leadership, departments, FAQs, feedback form, policies, and promotional campaigns while fixing detected accessibility barriers.
3. **Before & After Issue Register:** Interactive audit view comparing live portal violations against the verified reconstruction.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Lucide React, CSS3
- **Backend:** Node.js, Express 4
- **Accessibility Testing:** `axe-core`, Playwright (Chromium)

---

## Project Structure

```text
accessgov-platform/
├── client/src/
│   ├── components/
│   │   ├── ScannerModule.jsx       # Module A: WCAG URL scanner & report exporter
│   │   ├── SevaOneHeader.jsx       # Accessible header, dropdowns & mobile drawer
│   │   ├── SevaOnePortal.jsx       # Module B: Multi-page Seva One reconstruction
│   │   └── IssueRegisterView.jsx   # Before/After WCAG 2.2 AA issue register
│   ├── data/
│   │   ├── sevaOneData.js          # Authentic public content from sevaone.karnataka.gov.in
│   │   └── accessibilityIssues.js  # Audited issue register data
│   ├── main.jsx                    # Workspace shell & module switcher
│   └── styles.css                  # Seva One visual identity + WCAG 2.2 AA styles
├── public/assets/
│   ├── logos/                      # karnataka-logo.png, logo-148.webp
│   ├── images/                     # cm-108.webp, dcm-108.webp
│   ├── icons/
│   ├── banners/
│   └── fonts/
├── docs/
│   ├── ACCESSIBILITY_REPORT.md     # Before-and-after WCAG 2.2 AA comparison report
│   └── ASSET_INVENTORY.md          # Source documentation for all local assets
├── server/
│   ├── index.js                    # Express API and scan REST endpoints
│   ├── scanner.js                  # Bounded Playwright/axe crawler and persistence
│   └── aiExplainer.js              # Verified-rule explanations and optional AI summary
├── package.json
└── vite.config.js
```

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Install Playwright Chromium (if not already installed):**
   ```bash
   npx playwright install chromium
   ```
3. **Start development servers (Express API on `:5050` + Vite client on `:5173`):**
   ```bash
   npm run dev
   ```
4. **Build for production:**
   ```bash
   npm run build
   ```

## Deploying to Vercel

This repository includes `vercel.json` and `api/index.js`. Import the repository into Vercel with the project root set to this directory; Vercel will build the Vite frontend and route the Express API through the Node.js function. The scanner uses `@sparticuz/chromium` + `playwright-core` on Vercel and limits serverless crawls to three pages.

Optional environment variable:

```text
GEMINI_API_KEY=your-server-side-key
```

The key must be added in Vercel Project Settings → Environment Variables and must not use a `VITE_` prefix. Scan reports and screenshots use `/tmp` on Vercel, so they are ephemeral across function instances; use Vercel Blob/KV or another database before treating reports as durable production records. Vercel function duration and plan limits also apply to long crawls.

Deploy with the Vercel dashboard or CLI:

```bash
npx vercel login
npx vercel
npx vercel --prod
```

The scanner starts jobs with `POST /api/scans`, reports progress at `GET /api/scans/:scanId`, returns the complete report at `/report`, page-specific findings at `/pages/:pageIndex`, screenshots at `/evidence/...`, and the accessible preview at `/improved` or `/preview/:scanId`.

AI summaries use only sanitized rule IDs, severity and WCAG metadata. Set `GEMINI_API_KEY` optionally to enable the remote summary enhancer; deterministic verified-rule explanations remain available when no key is configured.

---

## Academic & Safety Disclaimer

This project is an accessibility engineering reconstruction. It does **not** submit real government applications or collect Aadhaar numbers, OTPs, passwords, CAPTCHAs, or payments. Citizens seeking official services should use `https://sevaone.karnataka.gov.in/`.
