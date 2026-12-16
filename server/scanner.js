const { chromium } = require("playwright");
const axePath = require.resolve("axe-core/axe.min.js");
const dns = require("node:dns").promises;
const net = require("node:net");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_DIR = path.join(__dirname, "data", "scans");
fs.mkdirSync(DATA_DIR, { recursive: true });

const scans = new Map();

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return (
      p[0] === 10 ||
      p[0] === 127 ||
      p[0] === 0 ||
      (p[0] === 169 && p[1] === 254) ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) ||
      p[0] >= 224
    );
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase();
    return x === "::1" || x === "::" || x.startsWith("fc") || x.startsWith("fd") || x.startsWith("fe80:");
  }
  return true;
}

async function validatePublicUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter a valid website URL (e.g. https://example.gov.in).");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS websites are supported.");
  }
  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }
  const records = await dns.lookup(url.hostname, { all: true });
  if (!records.length || records.some(r => isPrivateAddress(r.address))) {
    throw new Error("This address is not publicly accessible. Private and local network targets are blocked.");
  }
  return url.toString();
}

function mapWcagPrinciple(tags = [], id = "") {
  const joined = `${tags.join(" ")} ${id}`.toLowerCase();
  if (/wcag1|color-contrast|image-alt|alt|caption|heading|audio|video|cat\.text-alternatives|cat\.sensory/.test(joined)) {
    return "Perceivable";
  }
  if (/wcag2|keyboard|focus|tabindex|bypass|link-name|button-name|cat\.keyboard|cat\.navigation/.test(joined)) {
    return "Operable";
  }
  if (/wcag3|label|lang|html-has-lang|form|select-name|cat\.forms|cat\.language/.test(joined)) {
    return "Understandable";
  }
  return "Robust";
}

function extractWcagCriteria(tags = []) {
  return tags
    .filter(t => /^wcag\d{3,4}$/.test(t))
    .map(t => t.replace(/^wcag(\d)(\d)(\d+)$/, "WCAG $1.$2.$3"));
}

function buildAiExplanation(violation) {
  const id = violation.id;
  const examples = {
    "color-contrast": {
      plain: "Text or icon color does not stand out enough against its background.",
      impact: "Users with low vision, color blindness, or viewing screens in bright sunlight may not be able to read this text.",
      fixCode: "/* Ensure >= 4.5:1 contrast for normal text */\ncolor: #183981; /* on #ffffff */"
    },
    "image-alt": {
      plain: "An image is missing descriptive alternative text (alt attribute).",
      impact: "Screen-reader users hear only the file name or nothing at all instead of the image's meaning.",
      fixCode: '<img src="/logo.png" alt="Emblem of the Government of Karnataka" />'
    },
    "label": {
      plain: "A form input field does not have a programmatically associated <label>.",
      impact: "Screen-reader users cannot tell what information to type into the field, and clicking the label won't focus the input.",
      fixCode: '<label htmlFor="search-box">Search Services</label>\n<input id="search-box" type="search" />'
    },
    "link-name": {
      plain: "A link has no discernible text or accessible name.",
      impact: "Screen-reader users navigating by links hear 'link' without knowing where it goes.",
      fixCode: '<a href="/departments" aria-label="View all government departments">View all</a>'
    },
    "button-name": {
      plain: "A button has no discernible text or accessible name.",
      impact: "Assistive technology users cannot tell what action the button performs.",
      fixCode: '<button type="button" aria-label="Open navigation menu"><MenuIcon /></button>'
    },
    "landmark-unique": {
      plain: "Multiple navigation or region landmarks exist without unique labels.",
      impact: "Screen-reader users jumping between landmarks cannot distinguish primary navigation from secondary navigation.",
      fixCode: '<nav aria-label="Primary navigation">...</nav>'
    },
    "aria-allowed-role": {
      plain: "An ARIA role was applied to an HTML element that does not support that role.",
      impact: "Screen readers may misannounce the element or ignore its interactive behavior.",
      fixCode: '<article class="card">\n  <button type="button">Open Details</button>\n</article>'
    },
    "label-content-name-mismatch": {
      plain: "The element's aria-label does not include its visible text.",
      impact: "Voice-control users speaking the visible label cannot activate the control.",
      fixCode: '<button type="button">Promotional Campaigns</button>'
    }
  };

  const match = examples[id];
  return {
    plainEnglish: match ? match.plain : violation.help,
    userImpact: match ? match.impact : violation.description,
    fixExample: match ? match.fixCode : `<!-- Review ${violation.id} at ${violation.helpUrl} -->`
  };
}

async function fetchRobotsDisallow(origin) {
  try {
    const res = await fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    const disallowed = [];
    let inWildcard = false;
    for (const raw of lines) {
      const line = raw.split("#")[0].trim();
      if (!line) continue;
      if (/^user-agent:\s*\*/i.test(line)) {
        inWildcard = true;
      } else if (/^user-agent:/i.test(line)) {
        inWildcard = false;
      } else if (inWildcard && /^disallow:\s*/i.test(line)) {
        const p = line.replace(/^disallow:\s*/i, "").trim();
        if (p) disallowed.push(p);
      }
    }
    return disallowed;
  } catch {
    return [];
  }
}

function isDisallowed(pathname, rules) {
  return rules.some(rule => rule === "/" || (rule.length > 1 && pathname.startsWith(rule)));
}

async function runMultiPageScan(scanId, startUrl, maxPages = 5) {
  const state = scans.get(scanId);
  const updatePhase = phase => {
    state.phase = phase;
    state.updatedAt = new Date().toISOString();
  };

  let browser;
  try {
    updatePhase("Connecting to original website...");
    const parsedStart = new URL(startUrl);
    const origin = parsedStart.origin;
    const robotsRules = await fetchRobotsDisallow(origin);

    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      bypassCSP: true
    });
    const page = await context.newPage();

    // SSRF safeguard on all subrequests
    await page.route("**/*", async route => {
      try {
        const u = new URL(route.request().url());
        if (!["http:", "https:"].includes(u.protocol)) return route.abort();
        const found = await dns.lookup(u.hostname, { all: true });
        if (!found.length || found.some(r => isPrivateAddress(r.address))) return route.abort();
        return route.continue();
      } catch {
        return route.abort();
      }
    });

    const queue = [startUrl];
    const visited = new Set();
    const pageResults = [];
    const allIssues = [];
    let totalPasses = 0;
    let totalIncomplete = 0;

    while (queue.length > 0 && pageResults.filter(p => p.status === "scanned").length < maxPages) {
      const currentUrl = queue.shift();
      const normalized = currentUrl.split("#")[0];
      if (visited.has(normalized)) continue;
      visited.add(normalized);

      const uObj = new URL(normalized);
      if (isDisallowed(uObj.pathname, robotsRules)) {
        pageResults.push({ url: normalized, status: "skipped", reason: "Restricted by robots.txt" });
        state.pages = [...pageResults];
        continue;
      }

      try {
        updatePhase(`Loading website content (${normalized})...`);
        const response = await page.goto(normalized, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForTimeout(1200);

        updatePhase(`Rendering JavaScript elements & inspecting structure...`);
        const pageIndex = pageResults.length;
        const screenshotPath = path.join(DATA_DIR, `${scanId}_page_${pageIndex}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: false });

        // Check mobile overflow
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(200);
        const mobileOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        await page.setViewportSize({ width: 1440, height: 900 });

        updatePhase(`Running WCAG accessibility tests on ${uObj.pathname || "/"}...`);
        await page.addScriptTag({ path: axePath });
        const axeData = await page.evaluate(async () => {
          const results = await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]
            }
          });
          const links = Array.from(document.querySelectorAll("a[href]"))
            .map(a => a.href)
            .filter(Boolean);
          return {
            title: document.title || "Untitled page",
            finalUrl: location.href,
            violations: results.violations,
            passes: results.passes.length,
            incomplete: results.incomplete.length,
            links
          };
        });

        totalPasses += axeData.passes;
        totalIncomplete += axeData.incomplete;

        // Discover same-origin internal links
        const priorityPattern = /(about|service|department|contact|help|faq|feedback|policy|scheme)/i;
        const internalLinks = Array.from(new Set(axeData.links))
          .filter(href => {
            try {
              const u = new URL(href);
              return (
                u.origin === origin &&
                !visited.has(u.href.split("#")[0]) &&
                !/\.(pdf|zip|jpg|jpeg|png|webp|mp4|mp3)$/i.test(u.pathname) &&
                !/(login|signin|logout|auth)/i.test(u.pathname)
              );
            } catch {
              return false;
            }
          })
          .sort((a, b) => (priorityPattern.test(b) ? 1 : 0) - (priorityPattern.test(a) ? 1 : 0));

        for (const link of internalLinks.slice(0, 12)) {
          const clean = link.split("#")[0];
          if (!visited.has(clean) && !queue.includes(clean)) {
            queue.push(clean);
          }
        }

        const pageIssues = axeData.violations.map(v => {
          const principle = mapWcagPrinciple(v.tags, v.id);
          const criteria = extractWcagCriteria(v.tags);
          const ai = buildAiExplanation(v);
          return {
            id: v.id,
            title: v.help,
            severity: v.impact || "moderate",
            principle,
            wcagCriteria: criteria.length ? criteria : ["WCAG 2.2 Best Practice"],
            description: v.description,
            aiExplanation: ai,
            pageUrl: axeData.finalUrl,
            helpUrl: v.helpUrl,
            verification: "Automated (axe-core)",
            totalNodes: v.nodes.length,
            nodes: v.nodes.slice(0, 15).map(n => ({
              target: n.target,
              html: n.html,
              failureSummary: n.failureSummary
            }))
          };
        });

        allIssues.push(...pageIssues);
        pageResults.push({
          index: pageIndex,
          url: axeData.finalUrl,
          title: axeData.title,
          httpStatus: response?.status() ?? null,
          status: "scanned",
          issueCount: pageIssues.length,
          mobileOverflow,
          screenshotUrl: `/api/scans/${scanId}/evidence/${pageIndex}`
        });
        state.pages = [...pageResults];
        state.pagesScanned = pageResults.filter(p => p.status === "scanned").length;
        state.pagesDiscovered = visited.size + queue.length;
      } catch (err) {
        pageResults.push({
          url: normalized,
          status: "failed",
          reason: err.message || "Could not load page"
        });
        state.pages = [...pageResults];
      }
    }

    // Mark remaining queued pages as not_scanned due to page limit
    for (const rem of queue.slice(0, 10)) {
      if (!visited.has(rem)) {
        pageResults.push({ url: rem, status: "not_scanned", reason: `Max page limit (${maxPages}) reached` });
      }
    }

    updatePhase("Organising detected issues & generating accessibility report...");

    const severityCounts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    const principleCounts = { Perceivable: 0, Operable: 0, Understandable: 0, Robust: 0 };
    const recurringMap = new Map();

    for (const issue of allIssues) {
      severityCounts[issue.severity] = (severityCounts[issue.severity] || 0) + 1;
      principleCounts[issue.principle] = (principleCounts[issue.principle] || 0) + 1;
      const rec = recurringMap.get(issue.id) || { id: issue.id, title: issue.title, severity: issue.severity, pages: new Set() };
      rec.pages.add(issue.pageUrl);
      recurringMap.set(issue.id, rec);
    }

    const recurringIssues = Array.from(recurringMap.values())
      .filter(r => r.pages.size > 1)
      .map(r => ({ id: r.id, title: r.title, severity: r.severity, pageCount: r.pages.size }));

    const topPriorities = [...allIssues]
      .sort((a, b) => {
        const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
        return (order[a.severity] ?? 4) - (order[b.severity] ?? 4);
      })
      .slice(0, 3)
      .map(i => `${i.title} (${i.severity.toUpperCase()} · ${i.principle})`);

    const report = {
      scanId,
      websiteName: pageResults.find(p => p.status === "scanned")?.title || parsedStart.hostname,
      sourceUrl: startUrl,
      scannedAt: new Date().toISOString(),
      maxPages,
      pagesScanned: pageResults.filter(p => p.status === "scanned").length,
      totalIssues: allIssues.length,
      severityCounts,
      principleCounts,
      totalPasses,
      totalIncomplete,
      aiSummary: {
        overview:
          allIssues.length === 0
            ? "No automated WCAG 2.2 AA violations were detected on the scanned pages. Manual keyboard and screen-reader testing is still required."
            : `Detected ${allIssues.length} automated accessibility issue(s) across ${pageResults.filter(p => p.status === "scanned").length} scanned page(s).`,
        topPriorities,
        recurringIssues
      },
      pages: pageResults,
      issues: allIssues,
      note: "Automated findings are a starting point, not proof of full WCAG 2.2 AA conformance. Manual keyboard, screen-reader, and usability testing are still required."
    };

    fs.writeFileSync(path.join(DATA_DIR, `${scanId}.json`), JSON.stringify(report, null, 2));
    state.status = "completed";
    state.phase = "Scan complete";
    state.report = report;
  } catch (err) {
    state.status = "failed";
    state.error = err.message || "Scan failed";
  } finally {
    if (browser) await browser.close();
  }
}

async function startScanJob(rawUrl, maxPages = 5) {
  const target = await validatePublicUrl(rawUrl.trim());
  const limit = Math.min(Math.max(Number(maxPages) || 5, 1), 10);
  const scanId = crypto.randomUUID();
  scans.set(scanId, {
    scanId,
    sourceUrl: target,
    status: "running",
    phase: "Initialising headless browser...",
    maxPages: limit,
    pagesScanned: 0,
    pagesDiscovered: 1,
    pages: [],
    createdAt: new Date().toISOString()
  });
  runMultiPageScan(scanId, target, limit);
  return scans.get(scanId);
}

function getScanJob(scanId) {
  if (scans.has(scanId)) return scans.get(scanId);
  const filePath = path.join(DATA_DIR, `${scanId}.json`);
  if (fs.existsSync(filePath)) {
    const report = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return { scanId, status: "completed", phase: "Scan complete", report };
  }
  return null;
}

function getEvidencePath(scanId, pageIndex) {
  const p = path.join(DATA_DIR, `${scanId}_page_${Number(pageIndex)}.png`);
  return fs.existsSync(p) ? p : null;
}

module.exports = { startScanJob, getScanJob, getEvidencePath, validatePublicUrl };
