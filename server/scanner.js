const { launchBrowser } = require("./browser");
const axePath = require.resolve("axe-core/axe.min.js");
const dns = require("node:dns").promises;
const net = require("node:net");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { explainRuleSync, generateAiReportSummary } = require("./aiExplainer");
const { buildAccessiblePreviewHtml } = require("./reconstructor");

// Vercel's deployment filesystem is read-only; /tmp is writable but ephemeral.
// Local development keeps reports under server/data/scans for easy inspection.
const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "accessgov-scans")
  : path.join(__dirname, "data", "scans");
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
  const mapped = tags
    .filter(t => /^wcag\d{3,4}$/.test(t))
    .map(t => t.replace(/^wcag(\d)(\d)(\d+)$/, "WCAG $1.$2.$3"));
  return mapped.length ? mapped : ["WCAG 2.2 Best Practice"];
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
    let allowedOrigin = new URL(startUrl).origin;
    let robotsRules = await fetchRobotsDisallow(allowedOrigin);

    browser = await launchBrowser({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      bypassCSP: true
    });
    const page = await context.newPage();

    // Anti-SSRF / DNS rebinding safeguard on every network request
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
    const snapshotPages = [];
    const allIssues = [];
    let totalPasses = 0;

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
        updatePhase(`Loading website content (${uObj.pathname || "/"})...`);
        const response = await page.goto(normalized, { waitUntil: "domcontentloaded", timeout: 25000 });
        await page.waitForTimeout(1100);

        // Update allowedOrigin if the first page redirected to the canonical domain (e.g. sevasindhu -> sevaone)
        const finalOrigin = new URL(page.url()).origin;
        if (pageResults.length === 0 && finalOrigin !== allowedOrigin) {
          allowedOrigin = finalOrigin;
          robotsRules = await fetchRobotsDisallow(allowedOrigin);
        }

        updatePhase("Rendering JavaScript elements...");
        await page.waitForTimeout(400);

        const pageIndex = pageResults.length;
        const screenshotPath = path.join(DATA_DIR, `${scanId}_page_${pageIndex}.png`);
        const shotBuf = await page.screenshot({ path: screenshotPath, fullPage: false, type: "jpeg", quality: 65 });
        const screenshotDataUrl = process.env.VERCEL
          ? `data:image/jpeg;base64,${shotBuf.toString("base64")}`
          : `/api/scans/${scanId}/evidence/${pageIndex}`;

        updatePhase("Inspecting website structure...");
        const extracted = await page.evaluate(() => {
          const clean = s => (s || "").replace(/\s+/g, " ").trim();
          const navLinks = Array.from(document.querySelectorAll("header a, nav a"))
            .map(a => ({ text: clean(a.innerText), href: a.href }))
            .filter(l => l.text && l.href);
          const allLinks = Array.from(document.querySelectorAll("a[href]"))
            .map(a => a.href)
            .filter(Boolean);
          const images = Array.from(document.querySelectorAll("img"))
            .map(img => ({ src: img.src, alt: clean(img.getAttribute("alt")) }))
            .filter(i => i.src);
          const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
            .map(h => ({ tag: h.tagName, text: clean(h.innerText) }))
            .filter(h => h.text);
          const paragraphs = Array.from(document.querySelectorAll("main p, section p, article p"))
            .map(p => clean(p.innerText))
            .filter(t => t.length > 25);
          const buttons = Array.from(document.querySelectorAll("button, a.btn, [role='button']"))
            .map(b => clean(b.innerText))
            .filter(Boolean);
          const forms = Array.from(document.querySelectorAll("input:not([type='hidden']):not([type='password'])"))
            .map(el => ({
              type: el.type || "text",
              placeholder: el.placeholder || "",
              label: clean(
                document.querySelector(`label[for="${el.id}"]`)?.innerText ||
                  el.getAttribute("aria-label") ||
                  el.placeholder ||
                  el.name
              )
            }));
          const footerLinks = Array.from(document.querySelectorAll("footer a"))
            .map(a => ({ text: clean(a.innerText), href: a.href }))
            .filter(l => l.text && l.href);

          return {
            title: document.title || "Untitled page",
            lang: document.documentElement.getAttribute("lang") || "en",
            finalUrl: location.href,
            navLinks,
            allLinks,
            images,
            headings,
            paragraphs,
            buttons,
            forms,
            footerLinks
          };
        });

        snapshotPages.push({
          url: extracted.finalUrl,
          title: extracted.title,
          lang: extracted.lang,
          navLinks: extracted.navLinks.slice(0, 12),
          images: extracted.images.slice(0, 10),
          headings: extracted.headings.slice(0, 20),
          paragraphs: extracted.paragraphs.slice(0, 16),
          buttons: extracted.buttons.slice(0, 12),
          forms: extracted.forms.slice(0, 6),
          footerLinks: extracted.footerLinks.slice(0, 10)
        });

        updatePhase("Discovering internal pages...");
        const priorityPattern = /(about|service|department|contact|help|faq|feedback|policy|scheme)/i;
        const internalLinks = Array.from(new Set(extracted.allLinks))
          .filter(href => {
            try {
              const u = new URL(href);
              const cleanHref = u.href.split("#")[0];
              return (
                u.origin === allowedOrigin &&
                !visited.has(cleanHref) &&
                cleanHref !== extracted.finalUrl.split("#")[0] &&
                !/\.(pdf|zip|jpg|jpeg|png|webp|mp4|mp3|docx?)$/i.test(u.pathname) &&
                !/(login|signin|logout|auth|services\/?$)/i.test(u.pathname)
              );
            } catch {
              return false;
            }
          })
          .sort((a, b) => (priorityPattern.test(b) ? 1 : 0) - (priorityPattern.test(a) ? 1 : 0));

        for (const link of internalLinks.slice(0, 15)) {
          const clean = link.split("#")[0];
          if (!visited.has(clean) && !queue.includes(clean)) {
            queue.push(clean);
          }
        }

        updatePhase("Checking images and alternative text...");
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(150);
        const mobileOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        await page.setViewportSize({ width: 1440, height: 900 });

        updatePhase("Testing colour contrast, forms, and keyboard accessibility...");
        await page.addScriptTag({ path: axePath });

        updatePhase("Running WCAG accessibility tests...");
        const axeResults = await page.evaluate(async () => {
          const results = await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]
            }
          });
          return {
            violations: results.violations,
            incomplete: results.incomplete,
            passes: results.passes.length
          };
        });

        totalPasses += axeResults.passes;

        // Capture element-level screenshot clips for top violations on this page
        const mapRule = async (v, verificationLabel, clipBudget) => {
          const principle = mapWcagPrinciple(v.tags, v.id);
          const wcagCriteria = extractWcagCriteria(v.tags);
          const aiExplanation = explainRuleSync(v);

          let elementScreenshotUrl = null;
          if (clipBudget.remaining > 0 && v.nodes?.[0]?.target?.[0]) {
            try {
              const loc = page.locator(v.nodes[0].target[0]).first();
              if (await loc.isVisible({ timeout: 500 })) {
                const clipName = `${scanId}_page_${pageIndex}_clip_${clipBudget.index}.png`;
                const clipBuf = await loc.screenshot({ path: path.join(DATA_DIR, clipName), timeout: 1500, type: "jpeg", quality: 70 });
                elementScreenshotUrl = process.env.VERCEL
                  ? `data:image/jpeg;base64,${clipBuf.toString("base64")}`
                  : `/api/scans/${scanId}/evidence/${pageIndex}/${clipName}`;
                clipBudget.remaining -= 1;
                clipBudget.index += 1;
              }
            } catch {
              // Ignore if element cannot be clipped
            }
          }

          return {
            id: v.id,
            title: v.help,
            severity: v.impact || "moderate",
            principle,
            wcagCriteria,
            description: v.description,
            aiExplanation,
            pageUrl: extracted.finalUrl,
            helpUrl: v.helpUrl,
            verification: verificationLabel,
            elementScreenshotUrl,
            totalNodes: v.nodes.length,
            nodes: v.nodes.slice(0, 12).map(n => ({
              target: n.target,
              html: n.html,
              failureSummary: n.failureSummary
            }))
          };
        };

        const clipBudget = { remaining: 3, index: 0 };
        const pageIssues = [];
        for (const v of axeResults.violations) {
          pageIssues.push(await mapRule(v, "Automated (axe-core)", clipBudget));
        }
        for (const inc of axeResults.incomplete) {
          pageIssues.push(await mapRule(inc, "Requires Manual Review", { remaining: 0, index: 0 }));
        }

        allIssues.push(...pageIssues);
        pageResults.push({
          index: pageIndex,
          url: extracted.finalUrl,
          title: extracted.title,
          httpStatus: response?.status() ?? null,
          status: "scanned",
          issueCount: pageIssues.filter(i => i.verification === "Automated (axe-core)").length,
          manualReviewCount: pageIssues.filter(i => i.verification !== "Automated (axe-core)").length,
          mobileOverflow,
          screenshotUrl: screenshotDataUrl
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

    for (const rem of queue.slice(0, 12)) {
      if (!visited.has(rem)) {
        pageResults.push({
          url: rem,
          status: "not_scanned",
          reason: `Not scanned because maximum page limit (${maxPages}) was reached`
        });
      }
    }

    updatePhase("Organising detected issues...");
    const automatedIssues = allIssues.filter(i => i.verification === "Automated (axe-core)");
    const severityCounts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    const principleCounts = { Perceivable: 0, Operable: 0, Understandable: 0, Robust: 0 };

    for (const issue of automatedIssues) {
      severityCounts[issue.severity] = (severityCounts[issue.severity] || 0) + 1;
      principleCounts[issue.principle] = (principleCounts[issue.principle] || 0) + 1;
    }

    updatePhase("Generating accessibility report...");
    const scannedCount = pageResults.filter(p => p.status === "scanned").length;
    if (scannedCount === 0) {
      const firstReason = pageResults.find(p => p.reason)?.reason || "Connection timed out or refused.";
      const isTimeout = /TIMED_OUT|TIMEOUT/i.test(firstReason);
      state.status = "failed";
      state.error = isTimeout
        ? `Could not reach ${startUrl} from the server (${firstReason.split("\n")[0]}). Government portals hosted in India often block non-local/cloud datacenter IPs; run AccessGov locally (npm run dev) to scan this portal directly.`
        : `Could not inspect ${startUrl}: ${firstReason.split("\n")[0]}`;
      return;
    }

    const websiteName = pageResults.find(p => p.status === "scanned")?.title || new URL(startUrl).hostname;
    const aiSummary = await generateAiReportSummary({
      websiteName,
      pagesScanned: scannedCount,
      allIssues
    });

    const report = {
      scanId,
      websiteName,
      sourceUrl: startUrl,
      scannedAt: new Date().toISOString(),
      maxPages,
      pagesScanned: scannedCount,
      totalIssues: automatedIssues.length,
      manualReviewItems: allIssues.length - automatedIssues.length,
      severityCounts,
      principleCounts,
      totalPasses,
      aiSummary,
      pages: pageResults,
      issues: allIssues,
      note: "Automated findings are a starting point, not proof of full WCAG 2.2 AA conformance. Manual keyboard, screen-reader, and usability testing are still required."
    };

    report.improvedHtml = buildAccessiblePreviewHtml(report, snapshotPages);

    fs.writeFileSync(path.join(DATA_DIR, `${scanId}.json`), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(DATA_DIR, `${scanId}_snapshot.json`), JSON.stringify(snapshotPages, null, 2));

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

async function startScanJob(rawUrl, maxPages = 5, { awaitCompletion = false } = {}) {
  const target = await validatePublicUrl(rawUrl.trim());
  const requestedLimit = Math.max(Number(maxPages) || 5, 1);
  const limit = process.env.VERCEL
    ? Math.min(requestedLimit, 3)
    : Math.min(requestedLimit, 10);
  const scanId = crypto.randomUUID();
  scans.set(scanId, {
    scanId,
    sourceUrl: target,
    status: "running",
    phase: "Connecting to original website...",
    maxPages: limit,
    pagesScanned: 0,
    pagesDiscovered: 1,
    pages: [],
    createdAt: new Date().toISOString()
  });
  const scanPromise = runMultiPageScan(scanId, target, limit);
  if (awaitCompletion) await scanPromise;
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

function getScanSnapshot(scanId) {
  const filePath = path.join(DATA_DIR, `${scanId}_snapshot.json`);
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  }
  return [];
}

function getEvidencePath(scanId, pageIndex, clipName) {
  if (clipName) {
    const safeClip = path.basename(clipName);
    if (!safeClip.startsWith(`${scanId}_page_`)) return null;
    const p = path.join(DATA_DIR, safeClip);
    return fs.existsSync(p) ? p : null;
  }
  const p = path.join(DATA_DIR, `${scanId}_page_${Number(pageIndex)}.png`);
  return fs.existsSync(p) ? p : null;
}

module.exports = { startScanJob, getScanJob, getScanSnapshot, getEvidencePath, validatePublicUrl };
