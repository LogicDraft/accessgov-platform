import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Sparkles
} from "lucide-react";

const IMPACT_ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3 };

export default function ScannerModule({ onViewImproved }) {
  const [url, setUrl] = useState("");
  const [maxPages, setMaxPages] = useState(5);
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});
  const [severityFilter, setSeverityFilter] = useState("all");
  const [principleFilter, setPrincipleFilter] = useState("all");
  const [pageFilter, setPageFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("severity");
  const pollRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const report = job?.status === "completed" ? job.report : null;
  const scanning = job?.status === "running";

  async function startScan(e, overrideUrl) {
    if (e) e.preventDefault();
    if (pollRef.current) clearInterval(pollRef.current);
    setError("");
    setJob(null);

    let target = (overrideUrl ?? url).trim();
    if (!target) return setError("Enter a government website URL to begin.");
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    setUrl(target);

    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target, maxPages })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start scan.");
      setJob(data);
      setSeverityFilter("all");
      setPrincipleFilter("all");
      setPageFilter("all");
      setTypeFilter("all");
      setVerificationFilter("all");

      if (data.status === "failed") {
        setError(data.error || "The scan could not be completed.");
        return;
      }

      if (data.status === "running") {
        pollRef.current = setInterval(async () => {
          try {
            const pRes = await fetch(`/api/scans/${data.scanId}`);
            const pData = await pRes.json();
            setJob(pData);
            if (pData.status === "completed" || pData.status === "failed") {
              clearInterval(pollRef.current);
              if (pData.status === "failed") {
                setError(pData.error || "The scan could not be completed.");
              }
            }
          } catch {
            clearInterval(pollRef.current);
          }
        }, 900);
      }
    } catch (err) {
      setError(err.message || "The scan could not be completed.");
    }
  }

  const downloadJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `accessgov-scan-${report.scanId.slice(0, 8)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const downloadMarkdown = () => {
    if (!report) return;
    const lines = [
      `# AccessGov Accessibility Audit Report`,
      `- **Website:** ${report.websiteName}`,
      `- **URL:** ${report.sourceUrl}`,
      `- **Scanned At:** ${report.scannedAt}`,
      `- **Pages Scanned:** ${report.pagesScanned} (max ${report.maxPages})`,
      `- **Automated Issues:** ${report.totalIssues} | **Manual Review Items:** ${report.manualReviewItems || 0}`,
      ``,
      `## Issues`,
      ...report.issues.map(
        i =>
          `### [${i.severity.toUpperCase()}] ${i.title} (${i.principle} · ${i.verification})\n- **Page:** ${i.pageUrl}\n- **Criteria:** ${i.wcagCriteria.join(", ")}\n- **Plain English:** ${i.aiExplanation.plainEnglish}\n`
      )
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `accessgov-report-${report.scanId.slice(0, 8)}.md`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const issueTypes = useMemo(() => {
    if (!report?.issues) return [];
    return Array.from(new Set(report.issues.map(i => i.id))).sort();
  }, [report]);

  const filteredIssues = useMemo(() => {
    if (!report?.issues) return [];
    return [...report.issues]
      .filter(i => {
        if (severityFilter !== "all" && i.severity !== severityFilter) return false;
        if (principleFilter !== "all" && i.principle !== principleFilter) return false;
        if (pageFilter !== "all" && i.pageUrl !== pageFilter) return false;
        if (typeFilter !== "all" && i.id !== typeFilter) return false;
        if (verificationFilter !== "all" && i.verification !== verificationFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "elements") return (b.totalNodes || 0) - (a.totalNodes || 0);
        if (sortBy === "principle") return a.principle.localeCompare(b.principle);
        return (IMPACT_ORDER[a.severity] ?? 9) - (IMPACT_ORDER[b.severity] ?? 9);
      });
  }, [report, severityFilter, principleFilter, pageFilter, typeFilter, verificationFilter, sortBy]);

  const scannedPages = report?.pages?.filter(p => p.status === "scanned") || [];

  return (
    <main id="main-content" tabIndex={-1} className="audit-workspace-page">
      <section className="audit-workspace-wrap" aria-labelledby="scanner-heading">
        <header className="audit-workspace-header">
          <p className="premium-eyebrow">LIVE WCAG 2.2 LEVEL AA AUDIT WORKSPACE</p>
          <h1 id="scanner-heading">Accessibility Scanner</h1>
          <p>
            Inspect any publicly accessible website with Playwright headless Chromium and <code>axe-core</code>.
            Every scan renders JavaScript, crawls internal pages, captures visual evidence, and maps real WCAG findings.
          </p>
        </header>

        <div className="audit-command-bar">
          <form onSubmit={startScan}>
            <label htmlFor="scan-url" className="sr-only">Government Website URL</label>
            <div className="audit-input-group">
              <input
                id="scan-url"
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="Enter government website URL (e.g. https://example.gov.in)"
              />
              <select
                aria-label="Maximum pages to scan"
                value={maxPages}
                onChange={e => setMaxPages(Number(e.target.value))}
                className="audit-page-select"
              >
                <option value={1}>1 page</option>
                <option value={3}>Up to 3 pages</option>
                <option value={5}>Up to 5 pages</option>
                <option value={8}>Up to 8 pages</option>
              </select>
              <button type="submit" className="ag-btn-primary" disabled={scanning}>
                {scanning ? (
                  <>
                    <LoaderCircle className="spin" size={16} aria-hidden="true" /> Scanning…
                  </>
                ) : (
                  <>
                    <span>Scan Website</span>
                    <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
            <div className="preset-row">
              <span>Quick test:</span>
              <button
                type="button"
                className="preset-btn"
                disabled={scanning}
                onClick={() => startScan(null, "https://sevasindhu.karnataka.gov.in/")}
              >
                sevasindhu.karnataka.gov.in
              </button>
              <button
                type="button"
                className="preset-btn"
                disabled={scanning}
                onClick={() => startScan(null, "https://example.com")}
              >
                example.com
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
          <div className="audit-panel audit-progress-panel" role="status" aria-live="polite">
            <div className="progress-head">
              <LoaderCircle className="spin" size={18} aria-hidden="true" />
              <strong>{job.phase}</strong>
            </div>
            <p className="progress-meta">
              Pages scanned: {job.pagesScanned} / {job.maxPages} · Discovered: {job.pagesDiscovered}
            </p>
            <div className="skeleton-grid" aria-hidden="true">
              <div className="skeleton-box" />
              <div className="skeleton-box" />
              <div className="skeleton-box" />
            </div>
            {job.pages?.length > 0 && (
              <ul className="progress-page-list">
                {job.pages.map((p, idx) => (
                  <li key={idx}>
                    <span className={`page-status-dot ${p.status}`}>{p.status}</span>
                    <span>{p.url}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {report && (
          <div className="audit-report-stack" aria-live="polite">
            {/* Overview & Actions Strip */}
            <div className="audit-panel">
              <div className="results-header">
                <div>
                  <span className="audit-status-pill">Scan Complete · {new Date(report.scannedAt).toLocaleString()}</span>
                  <h2 className="audit-site-title">{report.websiteName}</h2>
                  <p className="summary-url">{report.sourceUrl}</p>
                </div>
                <div className="export-actions">
                  <button
                    type="button"
                    className="ag-btn-primary"
                    onClick={() => onViewImproved && onViewImproved(report)}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    <span>View Improved Website</span>
                    <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                  </button>
                  <button type="button" className="download-button secondary-export" onClick={downloadJson}>
                    <Download size={15} aria-hidden="true" /> JSON
                  </button>
                  <button type="button" className="download-button secondary-export" onClick={downloadMarkdown}>
                    <FileText size={15} aria-hidden="true" /> Report (.md)
                  </button>
                </div>
              </div>

              <div className="audit-kpi-strip">
                <div className="audit-kpi">
                  <span>Pages Scanned</span>
                  <strong>{report.pagesScanned}</strong>
                </div>
                <div className="audit-kpi">
                  <span>Automated Violations</span>
                  <strong>{report.totalIssues}</strong>
                </div>
                <div className="audit-kpi">
                  <span>Manual Review</span>
                  <strong>{report.manualReviewItems || 0}</strong>
                </div>
                <div className="audit-kpi">
                  <span>Rules Passed</span>
                  <strong>{report.totalPasses}</strong>
                </div>
              </div>

              <div className="audit-breakdowns-grid">
                <div className="breakdown-block">
                  <h3>Severity Distribution</h3>
                  <div className="severity-bars" aria-label="Issue severity breakdown">
                    {["critical", "serious", "moderate", "minor"].map(level => {
                      const count = report.severityCounts[level] || 0;
                      const pct = report.totalIssues ? Math.round((count / report.totalIssues) * 100) : 0;
                      return (
                        <div className="sev-bar-row" key={level}>
                          <span className="sev-label">{level}</span>
                          <div className="sev-track">
                            <div className={`sev-fill ${level}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="sev-count">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="breakdown-block">
                  <h3>WCAG 2.2 Principles</h3>
                  <div className="principle-grid">
                    {["Perceivable", "Operable", "Understandable", "Robust"].map(p => (
                      <div className="principle-row" key={p}>
                        <span>{p}</span>
                        <strong>{report.principleCounts?.[p] || 0}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* AI Summary Strip */}
            <div className="audit-panel audit-ai-panel">
              <div className="ai-head">
                <Sparkles size={16} aria-hidden="true" />
                <h3>AI Audit Summary &amp; Prioritisation</h3>
              </div>
              <p>{report.aiSummary.overview}</p>
              {report.aiSummary.topPriorities.length > 0 && (
                <div className="ai-priorities">
                  <strong>Recommended Priority Order:</strong>
                  <ul>
                    {report.aiSummary.topPriorities.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {report.aiSummary.recurringIssues.length > 0 && (
                <p className="ai-recurring">
                  <strong>Recurring across multiple pages:</strong>{" "}
                  {report.aiSummary.recurringIssues.map(r => `${r.title} (${r.pageCount} pages)`).join(" · ")}
                </p>
              )}
            </div>

            {/* Crawled Pages & Visual Evidence */}
            <div className="audit-panel">
              <h3>Crawled Pages &amp; Original Website Evidence</h3>
              <div className="evidence-grid">
                {report.pages.map((p, idx) => (
                  <article className="evidence-card" key={idx}>
                    {p.screenshotUrl ? (
                      <img
                        src={p.screenshotUrl}
                        alt={`Screenshot of ${p.title || p.url}`}
                        className="evidence-thumb"
                      />
                    ) : (
                      <div className="evidence-placeholder">
                        <ImageIcon size={24} aria-hidden="true" />
                        <span>{p.status.replace("_", " ")}</span>
                      </div>
                    )}
                    <div className="evidence-info">
                      <span className={`page-status-dot ${p.status}`}>{p.status.replace("_", " ")}</span>
                      <strong>{p.title || p.url}</strong>
                      <small>{p.url}</small>
                      {p.status === "scanned" && (
                        <small>
                          {p.issueCount} violation(s) · {p.manualReviewCount || 0} manual · Mobile overflow:{" "}
                          {p.mobileOverflow ? "Yes" : "No"}
                        </small>
                      )}
                      {p.reason && <small>{p.reason}</small>}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Structured Audit Table */}
            <div className="audit-panel">
              <div className="filter-controls-row">
                <h3>Detected Issues ({filteredIssues.length})</h3>
                <div className="filter-selects">
                  <select aria-label="Filter by severity" value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
                    <option value="all">All Severities</option>
                    <option value="critical">Critical</option>
                    <option value="serious">Serious</option>
                    <option value="moderate">Moderate</option>
                    <option value="minor">Minor</option>
                  </select>
                  <select aria-label="Filter by WCAG principle" value={principleFilter} onChange={e => setPrincipleFilter(e.target.value)}>
                    <option value="all">All Principles</option>
                    <option value="Perceivable">Perceivable</option>
                    <option value="Operable">Operable</option>
                    <option value="Understandable">Understandable</option>
                    <option value="Robust">Robust</option>
                  </select>
                  <select aria-label="Filter by page URL" value={pageFilter} onChange={e => setPageFilter(e.target.value)}>
                    <option value="all">All Pages</option>
                    {scannedPages.map(p => (
                      <option key={p.url} value={p.url}>{p.title || p.url}</option>
                    ))}
                  </select>
                  <select aria-label="Filter by issue type" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                    <option value="all">All Issue Types</option>
                    {issueTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <select aria-label="Filter by verification" value={verificationFilter} onChange={e => setVerificationFilter(e.target.value)}>
                    <option value="all">Automated &amp; Manual</option>
                    <option value="Automated (axe-core)">Automated Verified</option>
                    <option value="Requires Manual Review">Manual Review</option>
                  </select>
                  <select aria-label="Sort issues" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    <option value="severity">Sort: Severity</option>
                    <option value="elements">Sort: Affected Elements</option>
                    <option value="principle">Sort: WCAG Principle</option>
                  </select>
                </div>
              </div>

              <div className="audit-table-wrap">
                {filteredIssues.length === 0 ? (
                  <div className="success">
                    <Check size={20} aria-hidden="true" /> No findings match the current filter.
                  </div>
                ) : (
                  <table className="audit-table">
                    <thead>
                      <tr>
                        <th scope="col">Severity</th>
                        <th scope="col">Issue &amp; Affected Page</th>
                        <th scope="col">WCAG Criterion</th>
                        <th scope="col">Verification</th>
                        <th scope="col">Elements</th>
                        <th scope="col">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIssues.map((v, idx) => {
                        const key = `${v.id}-${v.pageUrl}-${idx}`;
                        const isOpen = !!expanded[key];
                        return (
                          <React.Fragment key={key}>
                            <tr className={isOpen ? "audit-row-open" : ""}>
                              <td>
                                <span className={`impact ${v.severity}`}>{v.severity}</span>
                              </td>
                              <td>
                                <strong className="audit-issue-title">{v.title}</strong>
                                <div className="audit-issue-url">{v.pageUrl}</div>
                              </td>
                              <td>
                                <span className="audit-principle-tag">{v.principle}</span>
                                <div className="audit-criteria-list">{v.wcagCriteria.join(", ")}</div>
                              </td>
                              <td className="audit-verif-cell">{v.verification}</td>
                              <td className="audit-num-cell">{v.totalNodes}</td>
                              <td>
                                <button
                                  type="button"
                                  className="audit-expand-btn"
                                  aria-expanded={isOpen}
                                  onClick={() => setExpanded(p => ({ ...p, [key]: !p[key] }))}
                                >
                                  <span>{isOpen ? "Hide" : "Inspect"}</span>
                                  <ChevronDown size={14} className={isOpen ? "rot" : ""} aria-hidden="true" />
                                </button>
                              </td>
                            </tr>
                            {isOpen && (
                              <tr className="audit-detail-row">
                                <td colSpan={6}>
                                  <div className="issue-detail audit-inspector-detail">
                                    <p><strong>Plain-English Explanation:</strong> {v.aiExplanation.plainEnglish}</p>
                                    <p><strong>Impact on Users with Disabilities:</strong> {v.aiExplanation.userImpact}</p>
                                    {v.elementScreenshotUrl && (
                                      <div className="element-evidence-box">
                                        <h4>Affected Element Visual Evidence</h4>
                                        <img
                                          src={v.elementScreenshotUrl}
                                          alt={`Visual crop of affected element for ${v.id}`}
                                          className="element-clip-img"
                                        />
                                      </div>
                                    )}
                                    <h4>Recommended Correction</h4>
                                    <code>{v.aiExplanation.fixExample}</code>
                                    <h4>Affected HTML Elements</h4>
                                    {v.nodes.slice(0, 4).map((n, i) => (
                                      <code key={i}>
                                        <strong>Selector:</strong> {n.target.join(", ")}
                                        <br />
                                        <strong>HTML:</strong> {n.html}
                                        <br />
                                        <small>{n.failureSummary}</small>
                                      </code>
                                    ))}
                                    <a href={v.helpUrl} target="_blank" rel="noreferrer">
                                      Deque / WCAG Guidance <ExternalLink size={13} aria-hidden="true" />
                                    </a>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <p className="report-note">
                <ClipboardCheck size={16} aria-hidden="true" /> {report.note}
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
