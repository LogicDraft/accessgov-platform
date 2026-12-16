const express = require("express");
const cors = require("cors");
const { launchBrowser } = require("./browser");
const axePath = require.resolve("axe-core/axe.min.js");
const dns = require("node:dns").promises;
const net = require("node:net");
const { startScanJob, getScanJob, getScanSnapshot, getEvidencePath } = require("./scanner");
const { buildAccessiblePreviewHtml } = require("./reconstructor");
const path = require("node:path");
const fs = require("node:fs");

const app = express();
app.use(cors());
app.use(express.json({ limit: "20kb" }));

function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 ||
      (p[0] === 169 && p[1] === 254) ||
      (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || p[0] >= 224;
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase();
    return x === "::1" || x === "::" || x.startsWith("fc") ||
      x.startsWith("fd") || x.startsWith("fe80:");
  }
  return true;
}

async function validatePublicUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new Error("Enter a valid website URL."); }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP and HTTPS websites are supported.");
  if (url.username || url.password) throw new Error("URLs containing credentials are not allowed.");
  const records = await dns.lookup(url.hostname, { all: true });
  if (!records.length || records.some(r => isPrivateAddress(r.address))) {
    throw new Error("This address is not publicly accessible. Private and local network targets are blocked.");
  }
  return url.toString();
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/scans", async (req, res) => {
  try {
    if (typeof req.body?.url !== "string") {
      return res.status(400).json({ error: "Please provide a website URL." });
    }
    const job = await startScanJob(req.body.url, req.body.maxPages, {
      awaitCompletion: Boolean(process.env.VERCEL)
    });
    res.status(202).json(job);
  } catch (err) {
    res.status(400).json({ error: err.message || "Could not start scan." });
  }
});

app.get("/api/scans/:scanId", (req, res) => {
  const job = getScanJob(req.params.scanId);
  if (!job) return res.status(404).json({ error: "Scan not found." });
  res.json(job);
});

app.get("/api/scans/:scanId/report", (req, res) => {
  const job = getScanJob(req.params.scanId);
  if (!job || !job.report) return res.status(404).json({ error: "Scan report not ready." });
  res.json(job.report);
});

app.get("/api/scans/:scanId/pages", (req, res) => {
  const job = getScanJob(req.params.scanId);
  if (!job || !job.report) return res.status(404).json({ error: "Scan report not ready." });
  res.json({
    scanId: req.params.scanId,
    pages: job.report.pages,
    issuesByPage: job.report.pages
      .filter(p => p.status === "scanned")
      .map(p => ({
        url: p.url,
        title: p.title,
        issues: job.report.issues.filter(i => i.pageUrl === p.url)
      }))
  });
});

app.get("/api/scans/:scanId/pages/:pageIndex", (req, res) => {
  const job = getScanJob(req.params.scanId);
  if (!job || !job.report) return res.status(404).json({ error: "Scan report not ready." });
  const pageIndex = Number(req.params.pageIndex);
  const page = job.report.pages?.[pageIndex];
  if (!page) return res.status(404).json({ error: "Scanned page not found." });
  res.json({
    scanId: req.params.scanId,
    page,
    issues: job.report.issues.filter(issue => issue.pageUrl === page.url)
  });
});

app.get("/api/scans/:scanId/improved", (req, res) => {
  const job = getScanJob(req.params.scanId);
  if (!job || !job.report) return res.status(404).json({ error: "Scan report not ready." });
  const snapshot = getScanSnapshot(req.params.scanId);
  res.json({
    scanId: req.params.scanId,
    sourceUrl: job.report.sourceUrl,
    websiteName: job.report.websiteName,
    previewUrl: `/preview/${req.params.scanId}`,
    snapshot
  });
});

app.get("/api/scans/:scanId/evidence/:pageIndex/:clipName?", (req, res) => {
  const filePath = getEvidencePath(req.params.scanId, req.params.pageIndex, req.params.clipName);
  if (!filePath) return res.status(404).json({ error: "Screenshot evidence not found." });
  res.sendFile(filePath);
});

function servePreview(req, res) {
  const job = getScanJob(req.params.scanId);
  if (!job || !job.report) {
    return res.status(404).send("<h1>Preview not found or scan still running.</h1>");
  }
  const snapshot = getScanSnapshot(req.params.scanId);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(buildAccessiblePreviewHtml(job.report, snapshot));
}

app.get("/preview/:scanId", servePreview);
app.get("/api/preview/:scanId", servePreview);

const distDir = path.join(__dirname, "..", "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

app.post("/api/scan", async (req, res) => {
  let browser;
  try {
    if (typeof req.body?.url !== "string") return res.status(400).json({ error: "Please provide a website URL." });
    const target = await validatePublicUrl(req.body.url.trim());
    browser = await launchBrowser({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1365, height: 900 },
      bypassCSP: true
    });
    const page = await context.newPage();

    // Block requests resolving to local/private IPs as an additional SSRF safeguard.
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

    const response = await page.goto(target, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(1200);
    await page.addScriptTag({ path: axePath });
    const report = await page.evaluate(async () => {
      const results = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]
        }
      });
      return {
        title: document.title || "Untitled page",
        pageUrl: location.href,
        violations: results.violations.map(v => ({
          id: v.id, impact: v.impact || "moderate", help: v.help,
          description: v.description, helpUrl: v.helpUrl,
          tags: v.tags, nodes: v.nodes.slice(0, 30).map(n => ({
            target: n.target, html: n.html, failureSummary: n.failureSummary
          })),
          totalNodes: v.nodes.length
        })),
        passes: results.passes.length,
        incomplete: results.incomplete.map(x => ({ id: x.id, help: x.help, impact: x.impact })),
        inapplicable: results.inapplicable.length
      };
    });
    res.json({
      ...report,
      httpStatus: response?.status() ?? null,
      scannedAt: new Date().toISOString(),
      engine: "axe-core",
      note: "Automated findings are a starting point, not proof of WCAG conformance. Manual keyboard, screen-reader, zoom and usability testing are still required."
    });
  } catch (err) {
    res.status(400).json({ error: err.message || "The scan could not be completed." });
  } finally {
    if (browser) await browser.close();
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 5050;
  app.listen(PORT, () => console.log(`AccessGov scanner API running on http://localhost:${PORT}`));
}

module.exports = app;
