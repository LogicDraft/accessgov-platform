const RULE_EXPLANATIONS = {
  "color-contrast": {
    plain: "Text or icon color does not have enough contrast against its background.",
    impact: "People with low vision, color blindness, or anyone reading outdoors in bright light may struggle to read the content.",
    fixCode: "/* Ensure at least 4.5:1 for normal text (3:1 for large text) */\n.element { color: #183981; background-color: #ffffff; }"
  },
  "image-alt": {
    plain: "An image is missing descriptive alternative text (alt attribute).",
    impact: "Screen-reader users cannot tell what the image conveys and may only hear the file name.",
    fixCode: '<img src="/logo.png" alt="Official government department emblem" />'
  },
  "label": {
    plain: "A form field is missing a linked <label> element.",
    impact: "Screen-reader users do not know what information to enter, and tapping the label will not focus the input.",
    fixCode: '<label for="service-search">Search Services</label>\n<input id="service-search" type="search" />'
  },
  "link-name": {
    plain: "A link has no readable text or accessible name.",
    impact: "Screen-reader users navigating by links hear only 'link' with no destination context.",
    fixCode: '<a href="/services" aria-label="Browse all government services">Browse Services</a>'
  },
  "button-name": {
    plain: "A button does not have a readable label for assistive technologies.",
    impact: "Keyboard and screen-reader users cannot tell what action the button triggers.",
    fixCode: '<button type="button" aria-label="Open navigation menu">Menu</button>'
  },
  "landmark-unique": {
    plain: "Multiple navigation or page regions exist without unique accessible labels.",
    impact: "Screen-reader users jumping between landmarks cannot distinguish primary navigation from secondary drawers.",
    fixCode: '<nav aria-label="Primary navigation">...</nav>'
  },
  "aria-allowed-role": {
    plain: "An ARIA role was added to an HTML element that does not allow that role.",
    impact: "Screen readers may misannounce the element or fail to expose keyboard interaction.",
    fixCode: '<article class="card">\n  <button type="button">Open Item</button>\n</article>'
  },
  "label-content-name-mismatch": {
    plain: "The element's aria-label overrides or omits its visible text.",
    impact: "Voice-control users speaking the visible text cannot activate the button or link.",
    fixCode: '<button type="button">Promotional Campaigns</button>'
  },
  "html-has-lang": {
    plain: "The page is missing a lang attribute on the <html> element.",
    impact: "Screen readers may pronounce page content in the wrong language or accent.",
    fixCode: '<html lang="en">'
  },
  "heading-order": {
    plain: "Heading levels skip a rank (for example jumping from <h1> directly to <h4>).",
    impact: "Screen-reader users navigating by headings may think sections are missing.",
    fixCode: '<h1>Portal Title</h1>\n<h2>Service Categories</h2>'
  },
  "region": {
    plain: "Some visible page content is placed outside semantic landmark regions (<header>, <main>, <footer>).",
    impact: "Screen-reader users skipping directly to main content or landmarks may miss this content.",
    fixCode: '<main id="main-content">\n  <!-- Page content -->\n</main>'
  }
};

function explainRuleSync(rule) {
  const match = RULE_EXPLANATIONS[rule.id];
  return {
    plainEnglish: match ? match.plain : rule.help,
    userImpact: match ? match.impact : rule.description,
    fixExample: match ? match.fixCode : `<!-- Fix ${rule.id}: ${rule.help} (${rule.helpUrl}) -->`
  };
}

/**
 * Optional AI-powered summary enhancer. Sends ONLY sanitized rule metadata
 * (never form values, PII, or user input) if GEMINI_API_KEY is configured,
 * and falls back cleanly to deterministic rule-grounded explanations.
 */
async function generateAiReportSummary({ websiteName, pagesScanned, allIssues }) {
  const automated = allIssues.filter(i => i.verification === "Automated (axe-core)");
  const manual = allIssues.filter(i => i.verification !== "Automated (axe-core)");

  const recurringMap = new Map();
  for (const issue of automated) {
    const rec = recurringMap.get(issue.id) || {
      id: issue.id,
      title: issue.title,
      severity: issue.severity,
      pages: new Set()
    };
    rec.pages.add(issue.pageUrl);
    recurringMap.set(issue.id, rec);
  }

  const recurringIssues = Array.from(recurringMap.values())
    .filter(r => r.pages.size > 1)
    .map(r => ({ id: r.id, title: r.title, severity: r.severity, pageCount: r.pages.size }));

  const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
  const topPriorities = [...automated]
    .sort((a, b) => (order[a.severity] ?? 4) - (order[b.severity] ?? 4))
    .slice(0, 4)
    .map(i => `${i.title} (${i.severity.toUpperCase()} · ${i.principle})`);

  let overview =
    automated.length === 0
      ? `No automated WCAG 2.2 AA violations were detected across ${pagesScanned} scanned page(s) of ${websiteName}. ${manual.length} item(s) still require manual review.`
      : `Found ${automated.length} verified automated issue(s) and ${manual.length} item(s) requiring manual review across ${pagesScanned} scanned page(s) of ${websiteName}.`;

  // Optional live Gemini API call using ONLY rule IDs & counts (zero PII)
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && automated.length > 0) {
    try {
      const ruleSummary = automated.slice(0, 8).map(i => `${i.id} (${i.severity}, ${i.principle})`).join("; ");
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Summarize these verified WCAG 2.2 AA findings for "${websiteName}" in 2 concise plain-English sentences without inventing any issues: ${ruleSummary}`
                  }
                ]
              }
            ]
          })
        }
      );
      if (resp.ok) {
        const json = await resp.json();
        const aiText = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (aiText) overview = aiText;
      }
    } catch {
      // Fallback gracefully to deterministic overview
    }
  }

  return {
    overview,
    topPriorities,
    recurringIssues
  };
}

module.exports = { explainRuleSync, generateAiReportSummary };
