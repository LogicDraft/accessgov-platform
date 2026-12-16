/**
 * Use the local Playwright browser during development and the Chromium binary
 * supplied by @sparticuz/chromium in Vercel serverless functions.
 */
async function launchBrowser(options = {}) {
  if (process.env.VERCEL) {
    const mod = await import("@sparticuz/chromium");
    const chromium = mod.default || mod;
    const { chromium: playwrightChromium } = require("playwright-core");
    return playwrightChromium.launch({
      ...options,
      args: [...chromium.args, "--disable-dev-shm-usage"],
      executablePath: await chromium.executablePath(),
      headless: chromium.headless
    });
  }

  const { chromium } = require("playwright");
  return chromium.launch(options);
}

module.exports = { launchBrowser };
