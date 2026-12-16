# AccessGov source inventory

Research date: 16 December 2026 (Asia/Calcutta)

## Verified public routes

| Requested/observed route | Result | Reconstruction decision |
|---|---|---|
| `https://sevasindhu.karnataka.gov.in/` | Redirected to `https://sevaone.karnataka.gov.in/` | Reconstruct the current Seva One experience reached from the requested URL. |
| `/Sevasindhu/English` | Redirected to Seva One | Retain legacy naming in explanatory content only. |
| `/` on Seva One | Public homepage | Header, identity hero, service search, statistics, announcements and footer are represented. |
| `/services/` | Public ServicePlus-style sign-in page | Demonstration only; no real authentication or sensitive data collection. |

## Observed content and structure

- Government of Karnataka branding and browser compatibility notice.
- Namma Seve (Seva One) heading, emblem area and public-service search.
- Current public leadership names shown on the inspected homepage: Shri. D.K. Shivakumar and Dr. G. Parameshwara.
- Navigation: About Seva One, Departments & Services, Other Services, FAQ, Contact Us, application status, feedback, website policy, registration/sign-in and promotional campaigns.
- Homepage sections: applications received today, total transactions, What's New, user manuals, video manual, sitemap, accessibility controls and social links.
- Sign-in route exposes email/mobile, OTP/password, CAPTCHA-like input, password recovery, registration and eligibility links.

## Asset and content limitations

The following publicly served assets were inspected on the live Seva One homepage and cached locally under `public/assets` for stable development rendering:

| Local asset | Verified source | Use |
|---|---|---|
| `assets/logos/karnataka-logo.png` | Government of Karnataka emblem | Header branding |
| `assets/logos/logo-148.webp` | `https://sevaone.karnataka.gov.in/images/logo-148.webp` | Seva One logo |
| `assets/images/cm-108.webp` | `https://sevaone.karnataka.gov.in/images/cm-216.webp` | Shri. D.K. Shivakumar portrait |
| `assets/images/dcm-108.webp` | `https://sevaone.karnataka.gov.in/images/dcm-216.webp` | Dr. G. Parameshwara portrait |

The reconstruction uses semantic alt text for the informative portraits and logo. Other unavailable imagery is represented with layout and CSS rather than invented photographs. No claim is made that the reconstruction is the official government site.

This prototype does not submit applications and does not collect passwords, OTPs, Aadhaar numbers, CAPTCHA responses, payments or other sensitive citizen data.
