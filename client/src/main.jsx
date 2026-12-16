import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUp, ExternalLink } from "lucide-react";
import FloatingNavbar from "./components/FloatingNavbar";
import SevaOnePortal from "./components/SevaOnePortal";
import ScannerModule from "./components/ScannerModule";
import IssueRegisterView from "./components/IssueRegisterView";
import "./styles.css";

function ImprovedPreviewView({ scanContext, onBackToScanner, onOpenSevaOne }) {
  const [viewMode, setViewMode] = useState("split");
  const isSevaSite = /sevaone\.karnataka\.gov\.in|sevasindhu\.karnataka\.gov\.in/i.test(
    scanContext?.sourceUrl || ""
  );
  const originalScreenshot = scanContext?.pages?.find(p => p.status === "scanned" && p.screenshotUrl)?.screenshotUrl;

  const openStandalone = () => {
    if (scanContext.improvedHtml) {
      const blob = new Blob([scanContext.improvedHtml], { type: "text/html" });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      return;
    }
    window.open(`/preview/${scanContext.scanId}`, "_blank", "noopener,noreferrer");
  };

  return (
    <main id="main-content" tabIndex={-1} className="audit-workspace-page">
      <section className="audit-workspace-wrap" aria-labelledby="improved-preview-h1">
        <div className="audit-panel">
          <div className="results-header">
            <div>
              <span className="audit-status-pill">Before &amp; After Accessibility Reconstruction</span>
              <h1 id="improved-preview-h1" className="audit-site-title" style={{ marginTop: 6 }}>
                {scanContext.websiteName}
              </h1>
              <p className="summary-url">
                Scan ID: <code>{scanContext.scanId}</code> · Original URL: {scanContext.sourceUrl}
              </p>
            </div>
            <div className="export-actions">
              <button type="button" className="ag-btn-primary" onClick={openStandalone}>
                <span>Open Standalone Preview</span>
                <ExternalLink size={15} aria-hidden="true" />
              </button>
              {isSevaSite && (
                <button type="button" className="download-button" onClick={onOpenSevaOne}>
                  Open Interactive Seva One Portal
                </button>
              )}
              <button type="button" className="download-button secondary-export" onClick={onBackToScanner}>
                Back to Audit Report
              </button>
            </div>
          </div>

          <div className="audit-kpi-strip">
            <div className="audit-kpi">
              <span>Issues Detected</span>
              <strong>{scanContext.totalIssues}</strong>
            </div>
            <div className="audit-kpi">
              <span>Manual Review Items</span>
              <strong>{scanContext.manualReviewItems || 0}</strong>
            </div>
            <div className="audit-kpi">
              <span>Pages Scanned</span>
              <strong>{scanContext.pagesScanned}</strong>
            </div>
            <div className="audit-kpi">
              <span>Target Standard</span>
              <strong>WCAG 2.2 AA</strong>
            </div>
          </div>

          <div className="comparison-toolbar">
            <div className="comparison-switch" role="group" aria-label="Comparison display mode">
              <button
                type="button"
                className={viewMode === "split" ? "active" : ""}
                aria-pressed={viewMode === "split"}
                onClick={() => setViewMode("split")}
              >
                Split Comparison
              </button>
              <button
                type="button"
                className={viewMode === "improved" ? "active" : ""}
                aria-pressed={viewMode === "improved"}
                onClick={() => setViewMode("improved")}
              >
                Improved Website
              </button>
              <button
                type="button"
                className={viewMode === "original" ? "active" : ""}
                aria-pressed={viewMode === "original"}
                onClick={() => setViewMode("original")}
              >
                Original Screenshot
              </button>
            </div>
            <span className="comparison-note">
              Improvements applied: skip link, unique landmarks, semantic headings, 4.5:1+ contrast, accessible form labels, and alt attributes.
            </span>
          </div>
        </div>

        <div className={`comparison-stage mode-${viewMode}`}>
          {(viewMode === "split" || viewMode === "original") && (
            <div className="audit-panel comparison-pane">
              <div className="pane-header">
                <strong>Original Website (Before)</strong>
                <span>Captured Screenshot</span>
              </div>
              {originalScreenshot ? (
                <img
                  src={originalScreenshot}
                  alt={`Original screenshot of ${scanContext.websiteName}`}
                  className="original-full-shot"
                />
              ) : (
                <p className="summary-url">No screenshot captured for this page.</p>
              )}
            </div>
          )}

          {(viewMode === "split" || viewMode === "improved") && (
            <div className="audit-panel comparison-pane">
              <div className="pane-header">
                <strong>Reconstructed Website (After WCAG 2.2 AA Fixes)</strong>
                <span>Live Accessible Preview</span>
              </div>
              <iframe
                title={`Accessible reconstruction preview of ${scanContext.websiteName}`}
                src={scanContext.improvedHtml ? undefined : `/preview/${scanContext.scanId}`}
                srcDoc={scanContext.improvedHtml || undefined}
                className="improved-preview-frame"
              />
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function App() {
  const [module, setModule] = useState("portal");
  const [portalPage, setPortalPage] = useState("home");
  const [scanContext, setScanContext] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSelectNav = id => {
    if (id === "about") {
      setModule("portal");
      setPortalPage("about");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (id === "portal") {
      setPortalPage("home");
    }
    setModule(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <div className="app-main">
        <FloatingNavbar
          activeModule={module}
          activePortalPage={portalPage}
          onSelectModule={handleSelectNav}
          onStartScanning={() => handleSelectNav("scanner")}
        />

        {module === "portal" && (
          <SevaOnePortal
            onScan={() => handleSelectNav("scanner")}
            scanContext={scanContext}
            externalPage={portalPage}
            onExternalPageSync={setPortalPage}
          />
        )}
        {module === "scanner" && (
          <ScannerModule
            onViewImproved={report => {
              setScanContext(report);
              setModule("preview");
            }}
          />
        )}
        {module === "preview" && scanContext && (
          <ImprovedPreviewView
            scanContext={scanContext}
            onBackToScanner={() => handleSelectNav("scanner")}
            onOpenSevaOne={() => handleSelectNav("portal")}
          />
        )}
        {module === "register" && <IssueRegisterView />}
      </div>

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-btn"
          aria-label="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
