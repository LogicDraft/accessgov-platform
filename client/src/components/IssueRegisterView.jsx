import React from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { ISSUE_REGISTER } from "../data/accessibilityIssues";

export default function IssueRegisterView() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="scanner-view" aria-labelledby="register-heading">
      <div className="scanner-intro">
        <p className="eyebrow">ACCESSGOV · WCAG 2.2 AA AUDIT</p>
        <h1 id="register-heading">Before &amp; After Issue Register</h1>
        <p>
          Comparison of automated (axe-core) and manual accessibility findings on{" "}
          <code>sevaone.karnataka.gov.in</code> versus the reconstructed AccessGov portal.
        </p>
      </div>

      <div className="scan-results">
        <div className="metrics">
          <div>
            <strong>{ISSUE_REGISTER.length}</strong>
            <span>Tracked issues</span>
          </div>
          <div>
            <strong>{ISSUE_REGISTER.filter(i => i.status === "Fixed").length}</strong>
            <span>Resolved in reconstruction</span>
          </div>
          <div>
            <strong>0</strong>
            <span>Automated axe violations</span>
          </div>
          <div>
            <strong>WCAG 2.2 AA</strong>
            <span>Target standard</span>
          </div>
        </div>

        <div className="register-list">
          {ISSUE_REGISTER.map(issue => (
            <article className="register-card" key={issue.id}>
              <div className="register-card-head">
                <span className={`impact ${issue.severity.toLowerCase()}`}>{issue.severity}</span>
                <h2>{issue.wcag}</h2>
                <span className="status-pill-fixed">
                  <CheckCircle2 size={14} aria-hidden="true" /> {issue.status}
                </span>
              </div>
              <p className="register-meta">
                <strong>Affected page(s):</strong> {issue.page}
              </p>
              <p className="register-meta">
                <strong>Element:</strong> <code>{issue.element}</code>
              </p>
              <p><strong>Original problem:</strong> {issue.problem}</p>
              <p><strong>Implemented fix:</strong> {issue.solution}</p>
              <p className="retest-line">
                <ShieldCheck size={14} aria-hidden="true" /> <strong>Retest result:</strong> {issue.retest}
              </p>
            </article>
          ))}
        </div>
      </div>
      </section>
    </main>
  );
}
