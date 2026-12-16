/**
 * Use the local Playwright browser during development and the Chromium binary
 * supplied by @sparticuz/chromium in Vercel serverless functions.
 */
let executablePathPromise = null;

async function getVercelExecutablePath(chromium) {
  if (!executablePathPromise) {
    executablePathPromise = chromium.executablePath().catch(err => {
      executablePathPromise = null;
      throw err;
    });
  }
  return executablePathPromise;
}

async function launchBrowser(options = {}) {
  if (process.env.VERCEL) {
    const mod = await import("@sparticuz/chromium");
    const chromium = mod.default || mod;
    const { chromium: playwrightChromium } = require("playwright-core");
    const executablePath = await getVercelExecutablePath(chromium);

    const launchOpts = {
      ...options,
      args: [
        ...chromium.args.filter(a => !a.startsWith("--headless")),
        "--disable-dev-shm-usage",
        "--no-sandbox"
      ],
      executablePath,
      headless: true
    };

    // Retry briefly if /tmp/chromium returns transient ETXTBSY right after inflation
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await playwrightChromium.launch(launchOpts);
      } catch (err) {
        if (/ETXTBSY/i.test(err?.message || "") && attempt < 4) {
          await new Promise(r => setTimeout(r, 350 * (attempt + 1)));
          continue;
        }
        throw err;
      }
    }
  }

  const { chromium } = require("playwright");
  return chromium.launch(options);
}

module.exports = { launchBrowser };
