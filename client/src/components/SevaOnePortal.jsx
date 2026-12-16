import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  ExternalLink,
  FileCheck2,
  FileText,
  HeartPulse,
  Landmark,
  Layers,
  MapPin,
  Phone,
  Play,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Store,
  Zap
} from "lucide-react";

function getDepartmentIcon(name = "") {
  const lower = name.toLowerCase();
  if (lower.includes("marketing")) return Store;
  if (lower.includes("agriculture")) return Sprout;
  if (lower.includes("ajsk")) return MapPin;
  if (lower.includes("animal") || lower.includes("ayush")) return HeartPulse;
  if (lower.includes("bescom") || lower.includes("electricity")) return Zap;
  if (lower.includes("transport") || lower.includes("ksrtc")) return Bus;
  if (lower.includes("water")) return Droplets;
  if (lower.includes("development authority")) return Landmark;
  return Building2;
}

function CountUpStat({ rawValue }) {
  const [display, setDisplay] = useState(rawValue);
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setDisplay(rawValue);
      return;
    }
    const targetNum = Number(String(rawValue).replace(/,/g, ""));
    if (!Number.isFinite(targetNum) || targetNum <= 0) return;
    let frame;
    const start = performance.now();
    const duration = 650;
    const formatLike = n => {
      // Preserve Indian comma format when original has 7+ digits (e.g., 17,35,830)
      if (String(rawValue).includes(",")) {
        return Math.round(n).toLocaleString("en-IN");
      }
      return String(Math.round(n));
    };
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(formatLike(targetNum * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setDisplay(rawValue);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rawValue]);
  return <>{display}</>;
}
import SevaOneHeader from "./SevaOneHeader";
import {
  ABOUT_CONTENT,
  ANNOUNCEMENTS,
  DEPARTMENTS,
  FAQ_ITEMS,
  LEADERSHIP,
  POLICY_SECTIONS,
  PORTAL_STATS,
  PROMOTIONS
} from "../data/sevaOneData";

function Breadcrumb({ title, onHome }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <a
        href="#home"
        onClick={e => {
          e.preventDefault();
          onHome();
        }}
      >
        Home
      </a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{title}</span>
    </nav>
  );
}

export default function SevaOnePortal({ onScan, scanContext, externalPage, onExternalPageSync }) {
  const [activePage, setActivePage] = useState(externalPage || "home");
  const [lang, setLang] = useState("en");
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [noticeIndex, setNoticeIndex] = useState(0);
  const [textScale, setTextScale] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [highlightLinks, setHighlightLinks] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Feedback form state (safe demonstration)
  const [feedback, setFeedback] = useState({ name: "", mobile: "", email: "", service: "", comments: "", rating: "" });
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Status demo state
  const [appId, setAppId] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(DEPARTMENTS.map(d => d.category)))],
    []
  );

  const filteredDepartments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEPARTMENTS.filter(d => {
      const matchCat = selectedCategory === "All" || d.category === selectedCategory;
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.parent.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [query, selectedCategory]);

  const navigate = pageId => {
    setActivePage(pageId);
    if (onExternalPageSync) onExternalPageSync(pageId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  React.useEffect(() => {
    if (externalPage && externalPage !== activePage) {
      setActivePage(externalPage);
    }
  }, [externalPage]);

  const handleFeedbackSubmit = e => {
    e.preventDefault();
    setFeedbackError("");
    if (!feedback.name.trim() || !feedback.mobile.trim() || !feedback.service.trim() || !feedback.comments.trim() || !feedback.rating) {
      setFeedbackError("Please complete all required fields marked with * before submitting.");
      return;
    }
    if (!/^\d{10}$/.test(feedback.mobile.trim())) {
      setFeedbackError("Enter a valid 10-digit mobile number.");
      return;
    }
    setFeedbackSubmitted(true);
  };

  return (
    <div
      className={[
        "portal",
        highContrast ? "high-contrast" : "",
        highlightLinks ? "highlight-links" : "",
        reduceMotion ? "reduce-motion" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ zoom: textScale / 100 }}
      id="top"
      lang={lang === "kn" ? "kn" : "en"}
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <SevaOneHeader
        activePage={activePage}
        onNavigate={navigate}
        lang={lang}
        setLang={setLang}
        textScale={textScale}
        setTextScale={setTextScale}
        highContrast={highContrast}
        setHighContrast={setHighContrast}
        highlightLinks={highlightLinks}
        setHighlightLinks={setHighlightLinks}
        reduceMotion={reduceMotion}
        setReduceMotion={setReduceMotion}
      />

      <main id="main-content" tabIndex={-1}>
        {scanContext && (
          <div className="scan-context-banner" role="status">
            <strong>Improved Accessible Preview</strong> — Generated from Scan{" "}
            <code>{scanContext.scanId.slice(0, 8)}</code> ({scanContext.sourceUrl}) ·{" "}
            {scanContext.totalIssues} automated issue(s) addressed in this reconstruction.
          </div>
        )}
        {activePage === "home" && (
          <>
            <section className="identity-hero" aria-labelledby="portal-title">
              <div className="identity-side">
                <img
                  src={LEADERSHIP.cm.image}
                  alt={LEADERSHIP.cm.alt}
                  width="108"
                  height="108"
                  className="leader-portrait"
                />
                <h2>{LEADERSHIP.cm.name}</h2>
                <span>{LEADERSHIP.cm.title}</span>
              </div>

              <div className="identity-center">
                <img
                  src="/assets/logos/logo-148.webp"
                  alt="Seva One official logo"
                  width="120"
                  height="107"
                  className="seva-logo"
                />
                <p className="gov-subtitle">Government of Karnataka</p>
                <h1 id="portal-title">
                  {lang === "kn" ? "ನಮ್ಮ ಸೇವೆ" : "NAMMA SEVE"} <span>(Seva One)</span>
                </h1>
              </div>

              <div className="identity-side">
                <img
                  src={LEADERSHIP.dcm.image}
                  alt={LEADERSHIP.dcm.alt}
                  width="108"
                  height="108"
                  className="leader-portrait"
                />
                <h2>{LEADERSHIP.dcm.name}</h2>
                <span>{LEADERSHIP.dcm.title}</span>
              </div>
            </section>

            <section className="search-hero" aria-labelledby="help-title">
              <h2 id="help-title">
                {lang === "kn" ? "ಇಂದು ನಾವು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?" : "How can we help you today?"}
              </h2>
              <form
                className="service-search"
                role="search"
                onSubmit={e => {
                  e.preventDefault();
                  navigate("departments");
                }}
              >
                <Search size={20} aria-hidden="true" />
                <label className="sr-only" htmlFor="home-service-query">
                  Search for services, certificates, departments
                </label>
                <input
                  id="home-service-query"
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search for services, certificates, departments..."
                />
                <button type="submit">
                  <Search size={16} aria-hidden="true" /> AI Search
                </button>
              </form>

              <div className="quick-actions">
                <button type="button" onClick={() => navigate("departments")}>
                  <Landmark size={18} aria-hidden="true" /> Departments &amp; Services
                </button>
                <button type="button" onClick={() => navigate("signin")}>
                  <ShieldCheck size={18} aria-hidden="true" /> Registered Users Login
                </button>
                <button type="button" onClick={() => navigate("application-status")}>
                  <FileCheck2 size={18} aria-hidden="true" /> Check Application Status
                </button>
              </div>
            </section>

            <section className="stats-dashboard" aria-label="Application statistics">
              {PORTAL_STATS.map((stat, idx) => {
                const StatIcon = idx === 0 ? FileText : idx === 1 ? Activity : Layers;
                return (
                  <article className="stat-metric-card" key={stat.label} style={{ animationDelay: `${idx * 70}ms` }}>
                    <div className="stat-card-top">
                      <span className="stat-icon-chip" aria-hidden="true">
                        <StatIcon size={18} />
                      </span>
                      <span className="stat-live-dot">Live Portal</span>
                    </div>
                    <strong>
                      <CountUpStat rawValue={stat.value} />
                    </strong>
                    <span>{stat.label}</span>
                  </article>
                );
              })}
            </section>

            <section className="portal-grid">
              <div className="main-column">
                <section className="content-card depts-dashboard-card reveal-section" aria-labelledby="home-depts-title">
                  <div className="depts-header-row">
                    <div>
                      <p className="premium-eyebrow">PUBLIC SERVICES / 142 DEPARTMENTS</p>
                      <h2 id="home-depts-title" className="premium-h2">Departments &amp; Services</h2>
                      <p className="premium-desc">
                        Explore government departments and discover the services, information and resources you need.
                      </p>
                    </div>
                    <button type="button" className="view-all-pill-btn" onClick={() => navigate("departments")}>
                      <span>View All</span>
                      <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="department-grid premium-dept-grid">
                    {DEPARTMENTS.slice(0, 9).map((d, idx) => {
                      const DeptIcon = getDepartmentIcon(d.name);
                      return (
                        <button
                          type="button"
                          key={d.name}
                          style={{ animationDelay: `${idx * 35}ms` }}
                          className="dept-service-card"
                          onClick={() => navigate("departments")}
                        >
                          <span className="dept-icon-badge" aria-hidden="true">
                            <DeptIcon size={18} />
                          </span>
                          <span className="dept-card-label">{d.name}</span>
                          <ArrowRight size={15} className="dept-card-arrow" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="content-card about-editorial-card reveal-section" aria-labelledby="home-about-title">
                  <div className="about-editorial-grid">
                    <div className="about-editorial-copy">
                      <p className="premium-eyebrow">ABOUT SEVA ONE</p>
                      <h2 id="home-about-title" className="premium-h2">A single window for citizen services.</h2>
                      <p className="editorial-body">{ABOUT_CONTENT.intro[0]}</p>
                      <div className="about-links editorial-actions">
                        <button type="button" className="editorial-primary-link" onClick={() => navigate("about")}>
                          <span>Read more about Seva One</span>
                          <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                        </button>
                        <button type="button" className="editorial-secondary-link" onClick={() => navigate("faq")}>
                          <span>Frequently Asked Questions</span>
                          <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <aside className="about-visual-panel" aria-label="Citizen delivery channels">
                      <span className="visual-badge-pill">Cashless · Faceless · Paperless</span>
                      <h3>Integrated Service Channels</h3>
                      <ul>
                        <li>Grama One centres</li>
                        <li>Janasevaka door-step delivery</li>
                        <li>Karnataka One centres</li>
                        <li>Bangalore One centres</li>
                      </ul>
                    </aside>
                  </div>
                </section>
              </div>

              <aside className="side-column" aria-label="Portal updates">
                <section className="content-card whats-new-card reveal-section" aria-labelledby="updates-title">
                  <div className="whats-new-accent" aria-hidden="true" />
                  <div className="whats-new-header">
                    <div>
                      <span className="latest-updates-pill">Latest updates</span>
                      <h2 id="updates-title" className="premium-h2">What&apos;s New</h2>
                    </div>
                    <div className="whats-new-controls">
                      <button
                        type="button"
                        className="carousel-nav-btn"
                        aria-label="Previous announcement"
                        disabled={ANNOUNCEMENTS.length <= 1}
                        onClick={() => setNoticeIndex(i => (i + ANNOUNCEMENTS.length - 1) % ANNOUNCEMENTS.length)}
                      >
                        <ChevronLeft size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="carousel-nav-btn"
                        aria-label="Next announcement"
                        disabled={ANNOUNCEMENTS.length <= 1}
                        onClick={() => setNoticeIndex(i => (i + 1) % ANNOUNCEMENTS.length)}
                      >
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <article className="whats-new-body" aria-live="polite">
                    <div className="whats-new-meta">
                      <span className="notice-date-label">{ANNOUNCEMENTS[noticeIndex].date}</span>
                      <span className="notice-counter">{noticeIndex + 1} / {ANNOUNCEMENTS.length}</span>
                    </div>
                    <h3 className="notice-headline">{ANNOUNCEMENTS[noticeIndex].text}</h3>
                    <button
                      type="button"
                      className="whats-new-action-link"
                      onClick={() => navigate(ANNOUNCEMENTS[noticeIndex].targetPage)}
                    >
                      <span>{ANNOUNCEMENTS[noticeIndex].actionLabel}</span>
                      <ArrowRight size={15} className="btn-arrow" aria-hidden="true" />
                    </button>
                  </article>
                </section>
              </aside>
            </section>
          </>
        )}

        {activePage === "about" && (
          <section className="subpage-container" aria-labelledby="about-page-title">
            <Breadcrumb title="About Seva One" onHome={() => navigate("home")} />
            <div className="about-page-layout">
              <div className="content-card about-page-main">
                <p className="eyebrow">ABOUT SEVA ONE</p>
                <h1 id="about-page-title" className="page-h1">A single window for citizen services</h1>
                {ABOUT_CONTENT.intro.map((p, idx) => (
                  <p key={idx} className="body-para">{p}</p>
                ))}
                <h2>Objectives</h2>
                <ul className="styled-list">
                  {ABOUT_CONTENT.objectives.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <aside className="about-page-aside" aria-label="Seva One at a glance">
                <section className="content-card about-fact-card">
                  <p className="eyebrow">AT A GLANCE</p>
                  <h2>Service delivery channels</h2>
                  <ul className="channel-list">
                    {ABOUT_CONTENT.channels.map(ch => <li key={ch}>{ch}</li>)}
                  </ul>
                </section>
                <section className="content-card about-help-card">
                  <p className="eyebrow">CITIZEN SUPPORT</p>
                  <h2>Need assistance?</h2>
                  <p>Use the FAQ and helpdesk information to find the right support channel.</p>
                  <button type="button" className="text-link-btn" onClick={() => navigate("faq")}>View FAQs <ArrowRight size={15} aria-hidden="true" /></button>
                </section>
              </aside>
            </div>
          </section>
        )}

        {activePage === "departments" && (
          <section className="subpage-container" aria-labelledby="depts-page-title">
            <Breadcrumb title="Departments & Services" onHome={() => navigate("home")} />
            <div className="content-card">
              <div className="section-title">
                <div>
                  <h1 id="depts-page-title" className="page-h1">Departments &amp; Services</h1>
                  <p>Showing {filteredDepartments.length} of {DEPARTMENTS.length} featured departments (142 total on live portal).</p>
                </div>
              </div>
              <div className="dept-filter-controls">
                <div className="dept-search-box">
                  <label htmlFor="dept-search-input">Search Service or Department</label>
                  <input
                    id="dept-search-input"
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search Service (e.g., BESCOM, Revenue, KSRTC)"
                  />
                </div>
                <div className="filter-bar" role="group" aria-label="Filter by department category">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      className={selectedCategory === cat ? "filter-chip active" : "filter-chip"}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="dept-directory-list">
                {filteredDepartments.map(d => (
                  <article className="dept-row-card" key={d.name}>
                    <div>
                      <h2>{d.name}</h2>
                      <p>({d.parent}) · Category: {d.category}</p>
                    </div>
                    <button type="button" className="dept-apply-btn" onClick={() => navigate("signin")}>
                      View &amp; Apply <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </article>
                ))}
                {filteredDepartments.length === 0 && (
                  <p className="empty-state">No department matched your search. Try clearing filters.</p>
                )}
              </div>
            </div>
          </section>
        )}

        {activePage === "faq" && (
          <section className="subpage-container" aria-labelledby="faq-page-title">
            <Breadcrumb title="Frequently Asked Questions" onHome={() => navigate("home")} />
            <div className="content-card">
              <h1 id="faq-page-title" className="page-h1">Frequently Asked Questions</h1>
              <p className="helpdesk-banner">
                <Phone size={16} aria-hidden="true" /> Helpdesk: <strong>080-44554455</strong>, 10 AM to 6 PM on government working days.
              </p>
              <div className="faq-accordion">
                {FAQ_ITEMS.map(item => (
                  <details key={item.q} className="faq-item">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {activePage === "feedback" && (
          <section className="subpage-container" aria-labelledby="feedback-page-title">
            <Breadcrumb title="Feedback" onHome={() => navigate("home")} />
            <div className="content-card">
              <p className="eyebrow">CITIZEN FEEDBACK MECHANISM</p>
              <h1 id="feedback-page-title" className="page-h1">Public Feedback &amp; Suggestions</h1>
              <p>We value your experience. Help us serve you better by sharing your feedback, suggestions, or grievances.</p>

              {feedbackError && (
                <div className="error" role="alert">
                  {feedbackError}
                </div>
              )}

              {feedbackSubmitted ? (
                <div className="success-box" role="status" aria-live="polite">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <div>
                    <strong>Demonstration Feedback Recorded</strong>
                    <p>No personal data was transmitted to government servers. Thank you for testing the accessible form.</p>
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() => {
                        setFeedbackSubmitted(false);
                        setFeedback({ name: "", mobile: "", email: "", service: "", comments: "", rating: "" });
                      }}
                    >
                      Submit another demo response
                    </button>
                  </div>
                </div>
              ) : (
                <form className="accessible-form" onSubmit={handleFeedbackSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="fb-name">Full Name <span aria-hidden="true">*</span></label>
                      <input
                        id="fb-name"
                        type="text"
                        required
                        aria-required="true"
                        value={feedback.name}
                        onChange={e => setFeedback({ ...feedback, name: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="fb-mobile">Mobile Number <span aria-hidden="true">*</span></label>
                      <input
                        id="fb-mobile"
                        type="tel"
                        required
                        aria-required="true"
                        placeholder="10-digit mobile number"
                        value={feedback.mobile}
                        onChange={e => setFeedback({ ...feedback, mobile: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="fb-email">Email Address</label>
                      <input
                        id="fb-email"
                        type="email"
                        value={feedback.email}
                        onChange={e => setFeedback({ ...feedback, email: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="fb-service">Service Name <span aria-hidden="true">*</span></label>
                      <input
                        id="fb-service"
                        type="text"
                        required
                        aria-required="true"
                        value={feedback.service}
                        onChange={e => setFeedback({ ...feedback, service: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-field">
                    <label htmlFor="fb-comments">Feedback Comments / Suggestions <span aria-hidden="true">*</span></label>
                    <textarea
                      id="fb-comments"
                      rows={4}
                      maxLength={300}
                      required
                      aria-required="true"
                      aria-describedby="fb-char-count"
                      value={feedback.comments}
                      onChange={e => setFeedback({ ...feedback, comments: e.target.value })}
                    />
                    <small id="fb-char-count">{feedback.comments.length}/300 characters</small>
                  </div>
                  <div className="form-field">
                    <label htmlFor="fb-rating">Rating <span aria-hidden="true">*</span></label>
                    <select
                      id="fb-rating"
                      required
                      aria-required="true"
                      value={feedback.rating}
                      onChange={e => setFeedback({ ...feedback, rating: e.target.value })}
                    >
                      <option value="">Select a rating</option>
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Good</option>
                      <option value="3">3 - Average</option>
                      <option value="2">2 - Needs Improvement</option>
                      <option value="1">1 - Poor</option>
                    </select>
                  </div>
                  <div className="demo-actions">
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() => {
                        setFeedbackError("");
                        setFeedback({ name: "", mobile: "", email: "", service: "", comments: "", rating: "" });
                      }}
                    >
                      Reset
                    </button>
                    <button type="submit">Submit Feedback</button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}

        {activePage === "privacy-policy" && (
          <section className="subpage-container" aria-labelledby="policy-page-title">
            <Breadcrumb title="Website Policy" onHome={() => navigate("home")} />
            <div className="content-card">
              <h1 id="policy-page-title" className="page-h1">Website Policy</h1>
              {POLICY_SECTIONS.map(sec => (
                <div key={sec.heading} className="policy-block">
                  <h2>{sec.heading}</h2>
                  <p>{sec.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === "promotions" && (
          <section className="subpage-container" aria-labelledby="promo-page-title">
            <Breadcrumb title="Promotional Campaigns" onHome={() => navigate("home")} />
            <div className="content-card">
              <p className="eyebrow">OFFICIAL AWARENESS MATERIAL</p>
              <h1 id="promo-page-title" className="page-h1">Awareness Audio and Posters</h1>
              <p>Listen to official awareness jingles and view posters about Karnataka citizen services.</p>
              <div className="promo-grid">
                {PROMOTIONS.map(item => (
                  <article className="promo-card" key={item.id}>
                    <span className="promo-badge">{item.category}</span>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                    <button
                      type="button"
                      className="promo-play-btn"
                      onClick={() => navigate("signin")}
                    >
                      <Play size={14} aria-hidden="true" /> Watch {item.title}
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {(activePage === "e-sign" || activePage === "holiday-calendar" || activePage === "contact" || activePage === "department-contacts" || activePage === "application-status" || activePage === "signin") && (
          <section className="subpage-container" aria-labelledby="utility-page-title">
            <Breadcrumb title={activePage.replace("-", " ").toUpperCase()} onHome={() => navigate("home")} />
            <div className="content-card">
              {activePage === "application-status" ? (
                <>
                  <p className="eyebrow">TRACKING (DEMONSTRATION)</p>
                  <h1 id="utility-page-title" className="page-h1">Check Application Status</h1>
                  <p>Enter a sample reference number to preview the accessible status lookup flow. Real applications must be tracked on the official Seva One portal.</p>
                  <form
                    className="accessible-form"
                    onSubmit={e => {
                      e.preventDefault();
                      setStatusMessage(
                        appId.trim()
                          ? `Demonstration result for "${appId.trim()}": Connect to the official Seva One portal to view live application status.`
                          : "Please enter an Application Reference ID."
                      );
                    }}
                  >
                    <div className="form-field">
                      <label htmlFor="app-ref-id">Application Reference Number</label>
                      <input
                        id="app-ref-id"
                        type="text"
                        value={appId}
                        onChange={e => setAppId(e.target.value)}
                        placeholder="e.g., SEVA-2026-000123"
                      />
                    </div>
                    <div className="demo-actions">
                      <button type="submit">Check Status (Demo)</button>
                      <a className="official-ext-link" href="https://sevaone.karnataka.gov.in/application-status" target="_blank" rel="noreferrer">
                        Open Official Status Tracker <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    </div>
                    {statusMessage && <p className="status-banner" role="status">{statusMessage}</p>}
                  </form>
                </>
              ) : activePage === "holiday-calendar" ? (
                <>
                  <p className="eyebrow">NOTIFICATION</p>
                  <h1 id="utility-page-title" className="page-h1">2027 Karnataka Government Holidays List</h1>
                  <p><Calendar size={16} aria-hidden="true" /> Official holiday notifications are published by the Department of Personnel and Administrative Reforms, Government of Karnataka.</p>
                  <a className="official-ext-link" href="https://sevaone.karnataka.gov.in/holiday-calendar" target="_blank" rel="noreferrer">
                    View Official Holiday Calendar <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </>
              ) : activePage === "contact" || activePage === "department-contacts" ? (
                <>
                  <p className="eyebrow">HELPDESK &amp; SUPPORT</p>
                  <h1 id="utility-page-title" className="page-h1">Contact Us</h1>
                  <p><strong>Seva One Citizen Helpdesk:</strong> 080-44554455 (10 AM to 6 PM on government working days)</p>
                  <p><strong>Department:</strong> Directorate of EDCS | Praja Seva Department | Government of Karnataka</p>
                  <button type="button" className="secondary-action" onClick={() => navigate("faq")}>
                    View 23 FAQs <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <p className="eyebrow">DEMONSTRATION NOTICE</p>
                  <h1 id="utility-page-title" className="page-h1">
                    {activePage === "e-sign" ? "e-Sign Services" : "Citizen Register / Sign In"}
                  </h1>
                  <div className="demo-warning">
                    <ShieldAlert size={20} aria-hidden="true" />
                    <p>
                      This AccessGov reconstruction does not collect Aadhaar numbers, OTPs, passwords, CAPTCHAs, or payments.
                      To submit real applications or authenticate via DigiLocker/SSO, please use the official Government of Karnataka portal.
                    </p>
                  </div>
                  <div className="demo-actions">
                    <a className="official-ext-link" href="https://sevaone.karnataka.gov.in/services/" target="_blank" rel="noreferrer">
                      Open Official Seva One Portal <ExternalLink size={15} aria-hidden="true" />
                    </a>
                    <button type="button" className="secondary-action" onClick={onScan}>
                      Scan Official Site in Module A
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer premium-footer">
        <div className="footer-inner">
          <div className="footer-brand-col">
            <strong>© 2026 Directorate of EDCS | Praja seva Department | Government of Karnataka</strong>
            <p className="footer-meta-line">
              Last Updated: 16 December 2026, 02:59 PM · Website Visitors: 12,45,283
            </p>
            <small className="disclaimer-pill">
              AccessGov WCAG 2.2 AA Reconstruction · Academic/Accessibility Prototype · Not an official Government of Karnataka website
            </small>
          </div>
          <nav className="footer-links-col" aria-label="Footer navigation">
            <button type="button" onClick={() => navigate("faq")}>User Manual</button>
            <button type="button" onClick={() => navigate("promotions")}>Video Manual</button>
            <button type="button" onClick={() => navigate("privacy-policy")}>Website Policy</button>
            <button type="button" onClick={() => navigate("feedback")}>Feedback</button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
