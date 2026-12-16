import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUp, ExternalLink } from "lucide-react";
import FloatingNavbar from "./components/FloatingNavbar";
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
