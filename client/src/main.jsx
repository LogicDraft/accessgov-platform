import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Accessibility, ClipboardCheck, Globe2, Landmark, Menu, ShieldCheck, X } from "lucide-react";
import SevaOnePortal from "./components/SevaOnePortal";
import ScannerModule from "./components/ScannerModule";
import IssueRegisterView from "./components/IssueRegisterView";
import "./styles.css";

function App() {
  const [module, setModule] = useState("portal");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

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
              <Accessibility size={18} aria-hidden="true" />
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
              <p>ACCESSIBLE GOVERNMENT WEB</p>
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

        {module === "portal" && <SevaOnePortal onScan={() => selectModule("scanner")} />}
        {module === "scanner" && <ScannerModule />}
        {module === "register" && <IssueRegisterView />}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
