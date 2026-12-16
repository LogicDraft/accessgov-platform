import React, { useState } from "react";
import { ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck, Globe2 } from "lucide-react";

export default function AccessGovHero({ onScanWebsite, onExplorePortal }) {
  const [previewMode, setPreviewMode] = useState("after");

  return (
    <section className="ag-hero" aria-labelledby="ag-hero-heading">
      <div className="ag-hero-inner">
        <div className="ag-hero-copy">
          <div className="ag-hero-kicker">
            <span>ACCESSGOV PLATFORM · WCAG 2.2 LEVEL AA</span>
          </div>
          <h1 id="ag-hero-heading">
            Making the digital world accessible to everyone.
          </h1>
          <p className="ag-hero-sub">
            Discover accessibility barriers in public websites, understand WCAG violations and explore improved digital experiences.
          </p>
          <div className="ag-hero-ctas">
            <button type="button" className="ag-btn-primary" onClick={onScanWebsite}>
              <span>Scan a Website</span>
              <ArrowRight size={16} className="btn-arrow" aria-hidden="true" />
            </button>
            <button type="button" className="ag-btn-secondary" onClick={onExplorePortal}>
              <span>Explore AccessGov</span>
            </button>
          </div>
          <div className="ag-hero-proof">
            <span><strong>Playwright + axe-core</strong> live browser inspection</span>
            <span aria-hidden="true">·</span>
            <span><strong>WCAG 2.2 AA</strong> automated &amp; manual audit</span>
          </div>
        </div>

        <div className="ag-hero-workbench" aria-label="AccessGov Audit Workbench Preview">
          <div className="wb-topbar">
            <div className="wb-url-pill">
              <Globe2 size={13} aria-hidden="true" />
              <span>sevaone.karnataka.gov.in</span>
            </div>
            <div className="wb-mode-switch" role="group" aria-label="Preview state comparison">
              <button
                type="button"
                className={previewMode === "before" ? "active" : ""}
                aria-pressed={previewMode === "before"}
                onClick={() => setPreviewMode("before")}
              >
                Before
              </button>
              <button
                type="button"
                className={previewMode === "after" ? "active" : ""}
                aria-pressed={previewMode === "after"}
                onClick={() => setPreviewMode("after")}
              >
                After Fix
              </button>
            </div>
          </div>

          <div className="wb-body">
            <div className="wb-summary-row">
              <div>
                <span className="wb-label">Audit Target</span>
                <strong>Seva One Citizen Portal</strong>
              </div>
              <div className={`wb-status-badge ${previewMode}`}>
                {previewMode === "before" ? (
                  <>
                    <AlertTriangle size={14} aria-hidden="true" /> 5 Issues Found
                  </>
                ) : (
                  <>
                    <ShieldCheck size={14} aria-hidden="true" /> 0 Axe Violations
                  </>
                )}
              </div>
            </div>

            <div className="wb-check-list">
              <div className="wb-check-row">
                <div>
                  <strong>1.4.3 Contrast (Minimum)</strong>
                  <span>Promotional link foreground vs. #fff7ed surface</span>
                </div>
                <span className={`wb-chip ${previewMode === "before" ? "fail" : "pass"}`}>
                  {previewMode === "before" ? "4.23:1 Fail" : "7.05:1 Pass"}
                </span>
              </div>
              <div className="wb-check-row">
                <div>
                  <strong>4.1.2 Name, Role, Value</strong>
                  <span>Interactive campaign cards &amp; semantic buttons</span>
                </div>
                <span className={`wb-chip ${previewMode === "before" ? "fail" : "pass"}`}>
                  {previewMode === "before" ? "Invalid role" : "Native button"}
                </span>
              </div>
              <div className="wb-check-row">
                <div>
                  <strong>1.3.1 Unique Landmarks</strong>
                  <span>Primary &amp; mobile navigation landmark labels</span>
                </div>
                <span className={`wb-chip ${previewMode === "before" ? "fail" : "pass"}`}>
                  {previewMode === "before" ? "Duplicate nav" : "Unique aria-label"}
                </span>
              </div>
            </div>

            <div className="wb-footer-note">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>
                {previewMode === "before"
                  ? "Detected automatically via Playwright & axe-core on live pages"
                  : "Reconstructed with preserved Karnataka Gov content & WCAG 2.2 AA fixes"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
