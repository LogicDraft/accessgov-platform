import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  LoaderCircle
} from "lucide-react";

const IMPACT_ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3 };

function formatWcagTags(tags = []) {
  return tags
    .filter(t => /^wcag\d+/.test(t) || t === "best-practice")
    .map(t => t.toUpperCase().replace(/^WCAG(\d)(\d)(\d+)$/, "WCAG $1.$2.$3"));
}

export default function ScannerModule() {
  const [url, setUrl] = useState("");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [impactFilter, setImpactFilter] = useState("all");

  const downloadJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "accessgov-accessibility-report.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const downloadMarkdown = () => {
    if (!report) return;
    const lines = [
      `# AccessGov Accessibility Scan Report`,
      `- **Page Title:** ${report.title}`,
      `- **URL:** ${report.pageUrl}`,
      `- **Scanned At:** ${report.scannedAt}`,
      `- **Violations:** ${report.violations.length} | **Passes:** ${report.passes} | **Manual Review:** ${report.incomplete.length}`,
      ``,
      `## Detected Violations`,
      ...report.violations.flatMap(v => [
        `### [${v.impact.toUpperCase()}] ${v.help} (\`${v.id}\`)`,
        `- **WCAG Criteria:** ${formatWcagTags(v.tags).join(", ") || "Best practice"}`,
        `- **Why it matters:** ${v.description}`,
        `- **Affected elements (${v.totalNodes}):**`,
        ...v.nodes.slice(0, 5).map(n => `  - \`${n.target.join(", ")}\` — ${n.failureSummary || "Inspect element"}`),
        `- **Guidance:** ${v.helpUrl}`,
        ``
      ])
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "accessgov-accessibility-report.md";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  async function runScan(e, overrideUrl) {
    if (e) e.preventDefault();
    setError("");
    setReport(null);
    let target = (overrideUrl ?? url).trim();
    if (!target) return setError("Paste a website URL to begin.");
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    setUrl(target);
    setScanning(true);
    try {
      const r = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setReport(data);
      setImpactFilter("all");
    } catch (err) {
      setError(err.message || "The scan could not be completed.");
    } finally {
      setScanning(false);
    }
  }

  const sortedViolations = useMemo(() => {
    if (!report?.violations) return [];
    const list = [...report.violations].sort(
      (a, b) => (IMPACT_ORDER[a.impact] ?? 9) - (IMPACT_ORDER[b.impact] ?? 9)
    );
    return impactFilter === "all" ? list : list.filter(v => v.impact === impactFilter);
  }, [report, impactFilter]);

  const affected = report?.violations?.reduce((n, v) => n + v.totalNodes, 0) || 0;

  return (
    <main id="main-content" tabIndex={-1}>
      <section className="scanner-view" aria-labelledby="scanner-heading">
      <div className="scanner-intro">
        <p className="eyebrow">ACCESSGOV · MODULE A</p>
        <h1 id="scanner-heading">Accessibility scanner</h1>
        <p>
          Scan any public website with Playwright and axe-core (WCAG 2.0 / 2.1 / 2.2 Level A &amp; AA).
          Automated results are a starting point; keyboard, screen-reader and usability testing remain essential.
        </p>
      </div>

      <div className="scanner-box">
        <form onSubmit={runScan}>
          <label htmlFor="scan-url">Website URL</label>
          <div className="scan-row">
            <input
              id="scan-url"
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://sevasindhu.karnataka.gov.in/"
            />
            <button type="submit" disabled={scanning}>
              {scanning ? (
                <>
                  <LoaderCircle className="spin" size={17} aria-hidden="true" /> Scanning…
                </>
              ) : (
                <>
                  Scan website <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
          <div className="preset-row">
            <span>Quick preset:</span>
            <button
              type="button"
              className="preset-btn"
              disabled={scanning}
              onClick={() => runScan(null, "https://sevaone.karnataka.gov.in/")}
            >
              Scan Seva One (sevaone.karnataka.gov.in)
            </button>
          </div>
        </form>
        {error && (
          <div className="error" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {scanning && (
        <div className="loading" role="status" aria-live="polite">
          <LoaderCircle className="spin" aria-hidden="true" /> Loading page and evaluating WCAG rules…
        </div>
      )}

      {report && (
        <div className="scan-results" aria-live="polite">
          <div className="results-header">
            <div>
              <p className="eyebrow">SCAN COMPLETE</p>
              <h2>{report.title}</h2>
              <p>{report.pageUrl}</p>
            </div>
            <div className="export-actions">
              <button type="button" className="download-button" onClick={downloadJson}>
                <Download size={16} aria-hidden="true" /> Export JSON
              </button>
              <button type="button" className="download-button secondary-export" onClick={downloadMarkdown}>
                <FileText size={16} aria-hidden="true" /> Export Report (.md)
              </button>
            </div>
          </div>

          <div className="metrics">
            <div>
              <strong>{report.violations.length}</strong>
              <span>Violation types</span>
            </div>
            <div>
              <strong>{affected}</strong>
              <span>Affected elements</span>
            </div>
            <div>
              <strong>{report.passes}</strong>
              <span>Rules passed</span>
            </div>
            <div>
              <strong>{report.incomplete.length}</strong>
              <span>Manual review</span>
            </div>
          </div>

          {report.violations.length > 0 && (
            <div className="filter-bar" role="group" aria-label="Filter violations by severity">
              {["all", "critical", "serious", "moderate", "minor"].map(level => (
                <button
                  key={level}
                  type="button"
                  className={impactFilter === level ? "filter-chip active" : "filter-chip"}
                  onClick={() => setImpactFilter(level)}
                >
                  {level === "all" ? "All severities" : level}
                </button>
              ))}
            </div>
          )}

          <div className="issue-list">
            <h3>Detected accessibility issues</h3>
            {sortedViolations.length === 0 && (
              <div className="success">
                <Check size={20} aria-hidden="true" /> No automated violations in this view. Manual testing is still required.
              </div>
            )}
            {sortedViolations.map(v => {
              const wcagTags = formatWcagTags(v.tags);
              return (
                <article className="issue" key={v.id}>
                  <button
                    type="button"
                    className="issue-button"
                    aria-expanded={!!expanded[v.id]}
                    onClick={() => setExpanded(p => ({ ...p, [v.id]: !p[v.id] }))}
                  >
                    <span className={`impact ${v.impact}`}>{v.impact}</span>
                    <span>
                      <b>{v.help}</b>
                      <small>
                        {v.id} · {v.totalNodes} affected element{v.totalNodes === 1 ? "" : "s"}
                        {wcagTags.length > 0 ? ` · ${wcagTags.slice(0, 3).join(", ")}` : ""}
                      </small>
                    </span>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                  {expanded[v.id] && (
                    <div className="issue-detail">
                      <h4>Why this matters</h4>
                      <p>{v.description}</p>
                      <h4>WCAG Success Criteria &amp; Tags</h4>
                      <div className="wcag-tags">
                        {wcagTags.map(tag => (
                          <span className="wcag-tag" key={tag}>{tag}</span>
                        ))}
                      </div>
                      <h4>Affected HTML elements &amp; recommended solution</h4>
                      {v.nodes.slice(0, 5).map((n, i) => (
                        <code key={i}>
                          <strong>Selector:</strong> {n.target.join(", ")}
                          <br />
                          <strong>HTML:</strong> {n.html}
                          <br />
                          <small>{n.failureSummary || "Inspect element contrast, semantics, or ARIA attributes."}</small>
                        </code>
                      ))}
                      <a href={v.helpUrl} target="_blank" rel="noreferrer">
                        Read Deque / WCAG guidance <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <p className="report-note">
            <ClipboardCheck size={16} aria-hidden="true" /> {report.note}
          </p>
        </div>
      )}
      </section>
    </main>
  );
}
