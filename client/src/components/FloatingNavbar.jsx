import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ClipboardCheck, Globe2, Info, Landmark, Menu, X } from "lucide-react";

const WORKSPACE_NAV_ITEMS = [
  { id: "portal", label: "Reconstructed Portal", icon: Landmark },
  { id: "scanner", label: "Accessibility Scanner", icon: Globe2 },
  { id: "register", label: "Issue Register", icon: ClipboardCheck },
  { id: "about", label: "About", icon: Info }
];

export default function FloatingNavbar({ activeModule, activePortalPage, onSelectModule, onStartScanning }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const navListRef = useRef(null);
  const itemRefs = useRef({});
  const mobileMenuRef = useRef(null);
  const triggerRef = useRef(null);

  const effectiveActiveId =
    activeModule === "portal" && activePortalPage === "about" ? "about" : activeModule;
  const targetId = hoveredId || effectiveActiveId;

  const updatePill = useCallback(() => {
    const container = navListRef.current;
    const el = itemRefs.current[targetId];
    if (!container || !el) {
      setPillStyle(s => ({ ...s, opacity: 0 }));
      return;
    }
    setPillStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1
    });
  }, [targetId]);

  useLayoutEffect(() => {
    updatePill();
  }, [updatePill]);

  useEffect(() => {
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [updatePill]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onClickOutside = e => {
      if (mobileOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [mobileOpen]);

  const handleSelect = id => {
    setMobileOpen(false);
    onSelectModule(id);
  };

  return (
    <div className={`floating-nav-shell ${scrolled ? "scrolled" : ""}`} ref={mobileMenuRef}>
      <div className="floating-nav-pill" role="region" aria-label="AccessGov primary workspace bar">
        <div className="floating-nav-left">
          <button
            ref={triggerRef}
            type="button"
            className={`floating-menu-trigger ${mobileOpen ? "is-open" : ""}`}
            aria-expanded={mobileOpen}
            aria-controls="mobile-floating-nav"
            aria-label={mobileOpen ? "Close workspace menu" : "Open workspace menu"}
            onClick={() => setMobileOpen(v => !v)}
          >
            <span className="menu-icon-stack" aria-hidden="true">
              <Menu size={18} className="icon-menu" />
              <X size={18} className="icon-close" />
            </span>
          </button>

          <a
            href="#top"
            className="topbar-brand"
            onClick={e => {
              e.preventDefault();
              handleSelect("portal");
            }}
          >
            <strong>
              access<span>gov</span>
            </strong>
          </a>
        </div>

        <nav
          className="floating-nav-items"
          aria-label="Workspace navigation"
          ref={navListRef}
          onMouseLeave={() => setHoveredId(null)}
          onBlur={e => {
            if (!navListRef.current?.contains(e.relatedTarget)) {
              setHoveredId(null);
            }
          }}
        >
          <span
            aria-hidden="true"
            className={`nav-sliding-pill ${hoveredId && hoveredId !== effectiveActiveId ? "is-hovering" : "is-active"}`}
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity
            }}
          />
          {WORKSPACE_NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = effectiveActiveId === item.id;
            return (
              <button
                key={item.id}
                ref={el => {
                  itemRefs.current[item.id] = el;
                }}
                type="button"
                className={`floating-nav-link ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onMouseEnter={() => setHoveredId(item.id)}
                onFocus={() => setHoveredId(item.id)}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={15} className="nav-item-icon" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="floating-nav-right">
          <button
            type="button"
            className="cta-scan-btn"
            onClick={() => {
              setMobileOpen(false);
              onStartScanning();
            }}
          >
            <span>Start Scanning</span>
            <ArrowRight size={15} className="cta-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-floating-nav"
          className="mobile-floating-panel"
          aria-label="Mobile workspace navigation"
        >
          <div className="mobile-panel-head">
            <span>ACCESSIBLE GOVERNMENT WEB</span>
            <kbd className="esc-hint">Esc</kbd>
          </div>
          {WORKSPACE_NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = effectiveActiveId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                style={{ animationDelay: `${idx * 45}ms` }}
                className={`mobile-floating-link ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            style={{ animationDelay: `${WORKSPACE_NAV_ITEMS.length * 45}ms` }}
            className="cta-scan-btn mobile-cta"
            onClick={() => {
              setMobileOpen(false);
              onStartScanning();
            }}
          >
            <span>Start Scanning</span>
            <ArrowRight size={15} className="cta-arrow" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}
