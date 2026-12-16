import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUp, ClipboardCheck, ExternalLink, Globe2, Landmark, Menu, ShieldCheck, X } from "lucide-react";
import SevaOnePortal from "./components/SevaOnePortal";
import ScannerModule from "./components/ScannerModule";
import IssueRegisterView from "./components/IssueRegisterView";
import "./styles.css";

function ImprovedPreviewView({ scanContext, onBackToScanner, onOpenSevaOne }) {
  const isSevaSite = /sevaone\.karnataka\.gov\.in|sevasindhu\.karnataka\.gov\.in/i.test(
    scanContext?.sourceUrl || ""
  );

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
    <main id="main-content" tabIndex={-1} className="softly-scanner-page">
      <section className="softly-scanner-wrap" aria-labelledby="improved-preview-h1">
        <div className="softly-card">
          <div className="results-header">
            <div>
              <span className="softly-badge-sage">Separately Hosted Reconstruction Preview</span>
              <h1 id="improved-preview-h1" style={{ margin: "4px 0" }}>
                Improved Accessible Website: {scanContext.websiteName}
              </h1>
              <p className="summary-url">
                Scan ID: <code>{scanContext.scanId}</code> · Original URL: {scanContext.sourceUrl}
              </p>
            </div>
            <div className="export-actions">
              <button type="button" className="softly-improve-btn" onClick={openStandalone}>
                Open Standalone Hosted Preview <ExternalLink size={15} aria-hidden="true" />
              </button>
              {isSevaSite && (
                <button type="button" className="download-button" onClick={onOpenSevaOne}>
                  Open Full Interactive Seva One Portal
                </button>
              )}
              <button type="button" className="download-button secondary-export" onClick={onBackToScanner}>
                Back to Scan Report
              </button>
            </div>
          </div>
        </div>

        <div className="softly-card" style={{ padding: 0, overflow: "hidden" }}>
          <iframe
            title={`Accessible reconstruction preview of ${scanContext.websiteName}`}
            src={scanContext.improvedHtml ? undefined : `/preview/${scanContext.scanId}`}
            srcDoc={scanContext.improvedHtml || undefined}
            style={{ width: "100%", height: "78vh", border: 0, display: "block" }}
          />
        </div>
      </section>
    </main>
  );
}

function App() {
  const [module, setModule] = useState("portal");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scanContext, setScanContext] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onClickOutside = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const selectModule = next => {
    setModule(next);
    setMenuOpen(false);
  };

  return (
    <div className="app-shell">
      <div className="app-main">
        <div className="app-topbar" role="region" aria-label="AccessGov workspace toolbar" ref={menuRef}>
          <div className="topbar-left">
            <button
              type="button"
              className="floating-menu-trigger"
              aria-expanded={menuOpen}
              aria-controls="workspace-floating-bar"
              aria-label={menuOpen ? "Close workspace menu" : "Open workspace menu"}
              onClick={() => setMenuOpen(v => !v)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
            <div className="topbar-brand">
              <strong>
                access<span>gov</span>
              </strong>
            </div>
          </div>

          <span className="prototype-pill">Prototype environment</span>

          {menuOpen && (
            <aside
              id="workspace-floating-bar"
              className="floating-workspace-bar"
              aria-label="AccessGov workspace modules"
            >
              <div className="floating-bar-header">
                <p>ACCESSIBLE GOVERNMENT WEB</p>
                <kbd className="esc-hint dark">Esc</kbd>
              </div>
              <button
                type="button"
                className={module === "portal" ? "active" : ""}
                onClick={() => selectModule("portal")}
              >
                <Landmark size={18} aria-hidden="true" /> Reconstructed portal
              </button>
              <button
                type="button"
                className={module === "scanner" ? "active" : ""}
                onClick={() => selectModule("scanner")}
              >
                <Globe2 size={18} aria-hidden="true" /> Accessibility scanner
              </button>
              <button
                type="button"
                className={module === "register" ? "active" : ""}
                onClick={() => selectModule("register")}
              >
                <ClipboardCheck size={18} aria-hidden="true" /> Issue register
              </button>
              <div className="sidebar-note">
                <ShieldCheck size={17} aria-hidden="true" />
                <span>
                  <b>WCAG 2.2 AA target</b>
                  <small>Seva One reconstruction</small>
                </span>
              </div>
            </aside>
          )}
        </div>

        {module === "portal" && (
          <SevaOnePortal
            onScan={() => selectModule("scanner")}
            scanContext={scanContext}
          />
        )}
        {module === "scanner" && (
          <ScannerModule
            onViewImproved={report => {
              setScanContext(report);
              selectModule("preview");
            }}
          />
        )}
        {module === "preview" && scanContext && (
          <ImprovedPreviewView
            scanContext={scanContext}
            onBackToScanner={() => selectModule("scanner")}
            onOpenSevaOne={() => selectModule("portal")}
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
