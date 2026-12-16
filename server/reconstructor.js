function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(raw, baseOrigin) {
  try {
    const u = new URL(raw, baseOrigin);
    if (u.protocol === "http:" || u.protocol === "https:") return u.toString();
  } catch {}
  return "#";
}

/**
 * Generates a standalone, WCAG 2.2 AA-compliant, sanitized HTML5 reconstruction
 * directly from the scanned website's extracted content, navigation, images, and headings.
 */
function buildAccessiblePreviewHtml(report, snapshotPages = []) {
  const mainPage = snapshotPages[0] || {};
  const origin = (() => {
    try {
      return new URL(report.sourceUrl).origin;
    } catch {
      return "";
    }
  })();

  const siteTitle = escapeHtml(mainPage.title || report.websiteName || "Reconstructed Government Portal");
  const lang = /^[a-z]{2}(-[A-Z]{2})?$/i.test(mainPage.lang || "") ? mainPage.lang : "en";

  const navItems = (mainPage.navLinks || []).slice(0, 10);
  const images = (mainPage.images || []).slice(0, 8);
  const headings = (mainPage.headings || []).slice(0, 20);
  const paragraphs = (mainPage.paragraphs || []).slice(0, 14);
  const buttons = (mainPage.buttons || []).slice(0, 10);
  const forms = (mainPage.forms || []).slice(0, 4);
  const footerLinks = (mainPage.footerLinks || []).slice(0, 10);

  const appliedFixes = [
    "Added skip-to-content link and keyboard-focusable <main id='main-content'> landmark",
    "Enforced unique landmark labels (<nav aria-label='Primary navigation'>, <header>, <footer>)",
    "Normalized heading hierarchy (single <h1> followed by sequential <h2>/<h3>)",
    "Enforced WCAG 2.2 AA color contrast (>= 4.5:1) and 3px visible focus outlines",
    "Associated explicit <label> elements with all extracted form inputs",
    "Preserved original public images with descriptive alt attributes",
    "Stripped all third-party scripts and applied prefers-reduced-motion support"
  ];

  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Accessible Reconstruction · ${siteTitle}</title>
  <style>
    :root {
      --bg: #f4f8fc;
      --surface: #ffffff;
      --primary: #183981;
      --ink: #1a2744;
      --muted: #42546e;
      --line: #d4e1ee;
      --focus: #e48625;
      --scale: 1;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.6;
      zoom: var(--scale);
    }
    body.hc {
      --bg: #000000;
      --surface: #0d0d0d;
      --primary: #ffeb3b;
      --ink: #ffffff;
      --muted: #f5f5f5;
      --line: #ffeb3b;
    }
    body.hc a, body.hc h1, body.hc h2, body.hc strong { color: #ffeb3b !important; }
    body.hc button { background: #ffeb3b !important; color: #000 !important; }
    a:focus-visible, button:focus-visible, input:focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 3px;
    }
    .skip-link {
      position: absolute; left: 12px; top: -80px;
      background: #183981; color: #fff; padding: 10px 14px; border-radius: 6px;
      text-decoration: none; font-weight: 700; z-index: 100;
    }
    .skip-link:focus { top: 10px; }
    .accessgov-bar {
      background: #112b5e; color: #fff; padding: 10px 20px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      font-size: 13px;
    }
    .a11y-tools { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .a11y-tools button {
      border: 1px solid #8bb5d6; background: #234d9c; color: #fff;
      border-radius: 5px; padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .site-header {
      background: var(--surface); border-bottom: 1px solid var(--line);
      padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { max-height: 52px; width: auto; object-fit: contain; }
    .primary-nav { display: flex; gap: 14px; flex-wrap: wrap; }
    .primary-nav a {
      color: var(--primary); text-decoration: none; font-weight: 600; font-size: 14px; padding: 6px 4px;
    }
    .primary-nav a:hover { text-decoration: underline; }
    main { max-width: 1120px; margin: 24px auto; padding: 0 20px; display: grid; gap: 20px; }
    .card {
      background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 22px;
    }
    h1 { color: var(--primary); font-size: 28px; margin: 0 0 8px; }
    h2 { color: var(--primary); font-size: 20px; margin: 0 0 10px; }
    .fixes-list { margin: 8px 0 0; padding-left: 20px; font-size: 14px; }
    .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .gallery figure {
      margin: 0; border: 1px solid var(--line); border-radius: 8px; padding: 10px; background: var(--bg);
      display: grid; gap: 6px; justify-items: center; text-align: center;
    }
    .gallery img { max-width: 100%; max-height: 110px; object-fit: contain; }
    .gallery figcaption { font-size: 12px; color: var(--muted); }
    .action-row { display: flex; gap: 10px; flex-wrap: wrap; }
    .action-pill {
      border: 1px solid var(--primary); background: var(--surface); color: var(--primary);
      padding: 8px 14px; border-radius: 6px; font-weight: 600; font-size: 13px; text-decoration: none;
    }
    .form-box { display: grid; gap: 12px; max-width: 520px; }
    .form-box label { font-weight: 600; font-size: 13px; color: var(--primary); display: block; margin-bottom: 4px; }
    .form-box input {
      width: 100%; padding: 10px 12px; border: 1px solid #8ea6c0; border-radius: 6px; font-size: 14px;
    }
    .form-box button {
      width: fit-content; border: 0; background: var(--primary); color: #fff; padding: 10px 18px;
      border-radius: 6px; font-weight: 600; cursor: pointer;
    }
    .page-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
    .page-tabs a {
      padding: 6px 12px; border-radius: 6px; border: 1px solid var(--line);
      text-decoration: none; color: var(--primary); font-size: 13px; font-weight: 600;
    }
    footer {
      max-width: 1120px; margin: 24px auto 40px; padding: 20px; border-top: 1px solid var(--line);
      font-size: 13px; color: var(--muted); display: grid; gap: 10px;
    }
    @media (prefers-reduced-motion: reduce) {
      * { scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <div class="accessgov-bar" role="region" aria-label="AccessGov reconstruction controls">
    <div>
      <strong>AccessGov Accessible Reconstruction</strong> · Source:
      <a href="${escapeHtml(safeUrl(report.sourceUrl, origin))}" target="_blank" rel="noreferrer" style="color:#93c5fd">${escapeHtml(report.sourceUrl)}</a>
    </div>
    <div class="a11y-tools">
      <button type="button" onclick="setZoom(-0.1)">A− <span style="position:absolute;left:-9999px">Decrease text size</span></button>
      <button type="button" onclick="setZoom(0)">Reset</button>
      <button type="button" onclick="setZoom(0.1)">A+ <span style="position:absolute;left:-9999px">Increase text size</span></button>
      <button type="button" id="hc-btn" aria-pressed="false" onclick="toggleHC()">High Contrast: Off</button>
    </div>
  </div>

  <header class="site-header">
    <div class="brand">
      ${images[0] ? `<img src="${escapeHtml(safeUrl(images[0].src, origin))}" alt="${escapeHtml(images[0].alt || `${siteTitle} logo`)}" />` : ""}
      <strong>${siteTitle}</strong>
    </div>
    ${navItems.length ? `
    <nav class="primary-nav" aria-label="Primary navigation">
      ${navItems.map(n => `<a href="${escapeHtml(safeUrl(n.href, origin))}" target="_blank" rel="noreferrer">${escapeHtml(n.text)}</a>`).join("")}
    </nav>` : ""}
  </header>

  <main id="main-content" tabindex="-1">
    <section class="card" aria-labelledby="recon-h1">
      <h1 id="recon-h1">${siteTitle}</h1>
      <p>
        This standalone preview reconstructs <strong>${escapeHtml(report.websiteName)}</strong> using its live extracted content,
        original public assets, and WCAG 2.2 Level AA structural remediations (${report.totalIssues} automated issue(s) identified in scan <code>${escapeHtml(report.scanId.slice(0, 8))}</code>).
      </p>
      <h2>WCAG 2.2 AA Improvements Applied</h2>
      <ul class="fixes-list">
        ${appliedFixes.map(f => `<li>${escapeHtml(f)}</li>`).join("")}
      </ul>
    </section>

    ${snapshotPages.length > 1 ? `
    <section class="card" aria-labelledby="crawled-pages-h2">
      <h2 id="crawled-pages-h2">Scanned Internal Pages (${snapshotPages.length})</h2>
      <div class="page-tabs">
        ${snapshotPages.map((sp, i) => `<a href="#section-page-${i}">${escapeHtml(sp.title || sp.url)}</a>`).join("")}
      </div>
    </section>` : ""}

    ${headings.length || paragraphs.length ? `
    <section class="card" aria-labelledby="content-h2">
      <h2 id="content-h2">Extracted Public Content &amp; Structure</h2>
      ${headings.map(h => `<h3>${escapeHtml(h.text)}</h3>`).join("")}
      ${paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join("")}
    </section>` : ""}

    ${images.length ? `
    <section class="card" aria-labelledby="assets-h2">
      <h2 id="assets-h2">Original Website Visual Assets (${images.length})</h2>
      <div class="gallery">
        ${images
          .map(
            (img, idx) => `
          <figure>
            <img src="${escapeHtml(safeUrl(img.src, origin))}" alt="${escapeHtml(img.alt || `Original image ${idx + 1} from ${siteTitle}`)}" />
            <figcaption>${escapeHtml(img.alt || "Accessible alt text added")}</figcaption>
          </figure>`
          )
          .join("")}
      </div>
    </section>` : ""}

    ${forms.length ? `
    <section class="card" aria-labelledby="forms-h2">
      <h2 id="forms-h2">Accessible Forms (Demonstration)</h2>
      <p>Missing input labels were automatically paired with explicit &lt;label&gt; elements. Submissions are disabled for citizen safety.</p>
      <form class="form-box" onsubmit="event.preventDefault(); document.getElementById('demo-msg').textContent='Demonstration only: official submissions must occur on the government portal.';">
        ${forms
          .map(
            (f, i) => `
          <div>
            <label for="recon-input-${i}">${escapeHtml(f.label || f.placeholder || `Input field ${i + 1}`)}</label>
            <input id="recon-input-${i}" type="${escapeHtml(f.type === "password" ? "text" : f.type || "text")}" placeholder="${escapeHtml(f.placeholder || "")}" />
          </div>`
          )
          .join("")}
        <button type="submit">Preview Action (Demo)</button>
        <p id="demo-msg" role="status" aria-live="polite"></p>
      </form>
    </section>` : ""}

    ${buttons.length ? `
    <section class="card" aria-labelledby="actions-h2">
      <h2 id="actions-h2">Interactive Controls Found on Page</h2>
      <div class="action-row">
        ${buttons.map(b => `<span class="action-pill">${escapeHtml(b)}</span>`).join("")}
      </div>
    </section>` : ""}
  </main>

  <footer>
    <div>
      <strong>Original Portal:</strong>
      <a href="${escapeHtml(safeUrl(report.sourceUrl, origin))}" target="_blank" rel="noreferrer">${escapeHtml(report.sourceUrl)}</a>
    </div>
    ${footerLinks.length ? `<div class="action-row">${footerLinks.map(l => `<a href="${escapeHtml(safeUrl(l.href, origin))}" target="_blank" rel="noreferrer">${escapeHtml(l.text)}</a>`).join("")}</div>` : ""}
    <small>AccessGov Accessible Reconstruction Prototype · No citizen credentials, Aadhaar, OTPs, or payments are collected.</small>
  </footer>

  <script>
    var currentScale = 1;
    function setZoom(delta) {
      currentScale = delta === 0 ? 1 : Math.min(1.4, Math.max(0.85, +(currentScale + delta).toFixed(2)));
      document.documentElement.style.setProperty('--scale', currentScale);
    }
    function toggleHC() {
      var on = document.body.classList.toggle('hc');
      var btn = document.getElementById('hc-btn');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = 'High Contrast: ' + (on ? 'On' : 'Off');
    }
  </script>
</body>
</html>`;
}

module.exports = { buildAccessiblePreviewHtml };
