import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Eye,
  HelpCircle,
  Languages,
  Link2,
  Menu,
  RotateCcw,
  X
} from "lucide-react";
import { NAV_STRUCTURE } from "../data/sevaOneData";

export default function SevaOneHeader({
  activePage,
  onNavigate,
  lang,
  setLang,
  textScale,
  setTextScale,
  highContrast,
  setHighContrast,
  highlightLinks,
  setHighlightLinks,
  reduceMotion,
  setReduceMotion
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [hoveredNavId, setHoveredNavId] = useState(null);
  const [navPillStyle, setNavPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navRef = useRef(null);
  const desktopNavRef = useRef(null);
  const navItemRefs = useRef({});

  const activeNavId = (() => {
    for (const item of NAV_STRUCTURE) {
      if (item.id === activePage) return item.id;
      if (item.children?.some(c => c.id === activePage)) return item.id;
    }
    return activePage;
  })();

  const targetNavId = hoveredNavId || openDropdown || activeNavId;

  const updateNavPill = useCallback(() => {
    const container = desktopNavRef.current;
    const el = navItemRefs.current[targetNavId];
    if (!container || !el) {
      setNavPillStyle(s => ({ ...s, opacity: 0 }));
      return;
    }
    setNavPillStyle({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1
    });
  }, [targetNavId]);

  useLayoutEffect(() => {
    updateNavPill();
  }, [updateNavPill, lang]);

  useEffect(() => {
    window.addEventListener("resize", updateNavPill);
    return () => window.removeEventListener("resize", updateNavPill);
  }, [updateNavPill]);

  useEffect(() => {
    const handleKey = e => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = e => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = pageId => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(pageId);
  };

  return (
    <header className="site-header-wrapper" ref={navRef}>
      {/* Top Utility Bar above the main Nav Bar */}
      <div className="site-utility-bar">
        <a
          className="official-mark"
          href="#home"
          onClick={e => {
            e.preventDefault();
            handleSelect("home");
          }}
        >
          <img
            src="/assets/logos/karnataka-logo.png"
            alt="Emblem of the Government of Karnataka"
            width="44"
            height="38"
          />
          <span>Government of Karnataka</span>
        </a>

        <div className="header-actions">
          <div className="lang-toggle" role="group" aria-label="Language selection">
            <Languages size={14} aria-hidden="true" />
            <button
              type="button"
              aria-pressed={lang === "en"}
              className={lang === "en" ? "active" : ""}
              onClick={() => setLang("en")}
            >
              English
            </button>
            <button
              type="button"
              aria-pressed={lang === "kn"}
              className={lang === "kn" ? "active" : ""}
              onClick={() => setLang("kn")}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <div className="nav-dropdown">
            <button
              type="button"
              className="a11y-header-btn"
              aria-haspopup="true"
              aria-expanded={openDropdown === "a11y"}
              onClick={() => setOpenDropdown(v => (v === "a11y" ? null : "a11y"))}
            >
              <span>Accessibility Controls</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>

            {openDropdown === "a11y" && (
              <div className="a11y-dropdown-panel" role="dialog" aria-label="Accessibility Controls">
                <div className="dropdown-header-hint">
                  <span>Accessibility</span>
                  <kbd className="esc-hint">Esc</kbd>
                </div>
                <div className="a11y-panel-row">
                  <span>Text Size ({textScale}%)</span>
                  <div className="a11y-size-btns">
                    <button
                      type="button"
                      onClick={() => setTextScale(v => Math.max(85, v - 10))}
                    >
                      A− <span className="sr-only">Decrease text size</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextScale(100)}
                      aria-label="Reset text size to 100%"
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextScale(v => Math.min(140, v + 10))}
                    >
                      A+ <span className="sr-only">Increase text size</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="a11y-toggle-item"
                  aria-pressed={highContrast}
                  onClick={() => setHighContrast(v => !v)}
                >
                  <Eye size={15} aria-hidden="true" />
                  <span>High Contrast</span>
                  <strong>{highContrast ? "On" : "Off"}</strong>
                </button>

                <button
                  type="button"
                  className="a11y-toggle-item"
                  aria-pressed={highlightLinks}
                  onClick={() => setHighlightLinks(v => !v)}
                >
                  <Link2 size={15} aria-hidden="true" />
                  <span>Highlight Links</span>
                  <strong>{highlightLinks ? "On" : "Off"}</strong>
                </button>

                <button
                  type="button"
                  className="a11y-toggle-item"
                  aria-pressed={reduceMotion}
                  onClick={() => setReduceMotion(v => !v)}
                >
                  <span>Reduce Motion</span>
                  <strong>{reduceMotion ? "On" : "Off"}</strong>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="signin-nav-btn"
            onClick={() => handleSelect("signin")}
          >
            Register / Sign In
          </button>

          <button
            type="button"
            className="menu-button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen(v => !v)}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Main Navigation Bar below utility bar */}
      <div className="site-nav-row">
        <nav
          className="desktop-nav"
          aria-label="Primary navigation"
          ref={desktopNavRef}
          onMouseLeave={() => setHoveredNavId(null)}
          onBlur={e => {
            if (!desktopNavRef.current?.contains(e.relatedTarget)) {
              setHoveredNavId(null);
            }
          }}
        >
          <span
            aria-hidden="true"
            className={`seva-nav-sliding-pill ${hoveredNavId && hoveredNavId !== activeNavId ? "is-hovering" : "is-active"}`}
            style={{
              transform: `translateX(${navPillStyle.left}px)`,
              width: `${navPillStyle.width}px`,
              opacity: navPillStyle.opacity
            }}
          />
          {NAV_STRUCTURE.map(item =>
            item.children ? (
              <div
                className="nav-dropdown"
                key={item.id}
                ref={el => {
                  navItemRefs.current[item.id] = el;
                }}
              >
                <button
                  type="button"
                  className={`nav-dropdown-btn ${activeNavId === item.id ? "active-link" : ""} ${openDropdown === item.id ? "is-open" : ""}`}
                  aria-haspopup="true"
                  aria-expanded={openDropdown === item.id}
                  onMouseEnter={() => setHoveredNavId(item.id)}
                  onFocus={() => setHoveredNavId(item.id)}
                  onClick={() => setOpenDropdown(v => (v === item.id ? null : item.id))}
                >
                  {lang === "kn" ? item.labelKn : item.label}
                  <ChevronDown size={13} className="nav-chevron" aria-hidden="true" />
                </button>
                {openDropdown === item.id && (
                  <div className="nav-dropdown-menu" role="menu">
                    <div className="dropdown-header-hint">
                      <span>{lang === "kn" ? item.labelKn : item.label}</span>
                      <kbd className="esc-hint">Esc</kbd>
                    </div>
                    {item.children.map(sub => (
                      <button
                        type="button"
                        role="menuitem"
                        key={sub.id}
                        onClick={() => handleSelect(sub.id)}
                      >
                        <strong>{sub.label}</strong>
                        <span>{sub.desc}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <a
                key={item.id}
                ref={el => {
                  navItemRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                className={activePage === item.id ? "active-link" : ""}
                aria-current={activePage === item.id ? "page" : undefined}
                onMouseEnter={() => setHoveredNavId(item.id)}
                onFocus={() => setHoveredNavId(item.id)}
                onClick={e => {
                  e.preventDefault();
                  handleSelect(item.id);
                }}
              >
                {lang === "kn" ? item.labelKn : item.label}
              </a>
            )
          )}
          <button
            type="button"
            ref={el => {
              navItemRefs.current.help = el;
            }}
            className="help-button nav-help-btn"
            onMouseEnter={() => setHoveredNavId("help")}
            onFocus={() => setHoveredNavId("help")}
            onClick={() => handleSelect("faq")}
          >
            <HelpCircle size={15} className="nav-item-icon" aria-hidden="true" /> Help
          </button>
        </nav>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-drawer-nav"
          className="mobile-drawer-nav"
          aria-label="Mobile navigation"
        >
          {NAV_STRUCTURE.map(item =>
            item.children ? (
              <div className="mobile-group" key={item.id}>
                <span className="mobile-group-title">{lang === "kn" ? item.labelKn : item.label}</span>
                {item.children.map(sub => (
                  <button type="button" key={sub.id} onClick={() => handleSelect(sub.id)}>
                    {sub.label}
                  </button>
                ))}
              </div>
            ) : (
              <button type="button" key={item.id} onClick={() => handleSelect(item.id)}>
                {lang === "kn" ? item.labelKn : item.label}
              </button>
            )
          )}
          <button type="button" onClick={() => handleSelect("faq")}>
            Help
          </button>
          <button type="button" onClick={() => handleSelect("signin")}>
            Register / Sign In
          </button>
        </nav>
      )}
    </header>
  );
}
