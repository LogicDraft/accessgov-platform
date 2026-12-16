export const ISSUE_REGISTER = [
  {
    id: "color-contrast",
    page: "All pages (/, /about, /departments, /faq, /feedback, /privacy-policy, /promotions)",
    element: ".promo-campaign-link > span (\"Promotional Campaigns\")",
    wcag: "1.4.3 Contrast (Minimum) – Level AA",
    severity: "Serious",
    problem: "Foreground #c9510c on background #fff7ed at 12px normal weight has a contrast ratio of 4.23:1, below the 4.5:1 minimum.",
    solution: "Darken foreground text to #9a3412 (contrast ratio 7.05:1 on #fff7ed) and ensure 12px+ readable typography.",
    status: "Fixed",
    retest: "Passed in axe-core re-audit (0 violations)"
  },
  {
    id: "landmark-unique",
    page: "/about, /departments, /faq, /feedback, /privacy-policy, /promotions",
    element: "<nav class=\"mobile-drawer__nav\">",
    wcag: "1.3.1 Info and Relationships / Best Practice",
    severity: "Moderate",
    problem: "Multiple <nav> landmarks exist without distinct aria-label attributes, making screen reader landmark navigation ambiguous.",
    solution: "Assign unique aria-label=\"Primary navigation\" to desktop nav and aria-label=\"Mobile navigation\" (only mounted when open) to mobile drawer.",
    status: "Fixed",
    retest: "Passed in axe-core re-audit (0 violations)"
  },
  {
    id: "aria-allowed-role",
    page: "/promotions",
    element: "<article class=\"promo-video-card\" role=\"button\" tabindex=\"0\">",
    wcag: "4.1.2 Name, Role, Value – Level A",
    severity: "Minor",
    problem: "Assigning role=\"button\" to semantic <article> elements violates ARIA allowed-role rules.",
    solution: "Use a semantic <article> card with a native <button type=\"button\"> inside it for the interactive action.",
    status: "Fixed",
    retest: "Passed in axe-core re-audit (0 violations)"
  },
  {
    id: "label-content-name-mismatch",
    page: "/promotions",
    element: "<article class=\"promo-video-card\" aria-label=\"...\">",
    wcag: "2.5.3 Label in Name – Level A",
    severity: "Serious",
    problem: "The aria-label on the card omitted the visible category/description text inside the element, breaking voice-control activation.",
    solution: "Remove overriding aria-label on the container and use a native <button> whose accessible name matches its visible label.",
    status: "Fixed",
    retest: "Passed in axe-core re-audit (0 violations)"
  },
  {
    id: "manual-search-label",
    page: "/ and /departments (Manual Audit)",
    element: "<input placeholder=\"Search for services...\">",
    wcag: "3.3.2 Labels or Instructions / 1.3.1 – Level A",
    severity: "Serious",
    problem: "Live site search inputs lacked explicit <label for=\"...\"> or aria-label, relying only on placeholder text.",
    solution: "Add visually-hidden <label htmlFor=\"...\"> elements paired with every search and form input.",
    status: "Fixed",
    retest: "Verified via DOM inspection & axe-core"
  },
  {
    id: "manual-keyboard-dropdowns",
    page: "Header Navigation (Manual Audit)",
    element: "Other Services, Contact Us, Check Application Status dropdowns",
    wcag: "2.1.1 Keyboard / 2.4.7 Focus Visible – Level A/AA",
    severity: "Serious",
    problem: "Dropdown menus need Escape-to-close, aria-expanded state, aria-haspopup=\"true\", and visible focus rings.",
    solution: "Implemented keyboard-accessible dropdown buttons with aria-expanded, Escape key dismissal, and 3px #e48625 focus-visible outlines.",
    status: "Fixed",
    retest: "Verified via keyboard tab/Escape testing"
  }
];
