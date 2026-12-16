// Vercel's Node runtime invokes this single function for the /api route.
// The rewrite stores the original path in __route so Express receives the
// route it was written for (for example /api/scans/:scanId).
const app = require("../server/index");

module.exports = (req, res) => {
  const parsed = new URL(req.url || "/", "http://vercel.local");
  const routeFromQuery = parsed.searchParams.get("__route");
  const route = typeof req.query?.__route === "string" ? req.query.__route : routeFromQuery;
  if (route) {
    const query = new URLSearchParams();
    for (const [key, value] of parsed.searchParams.entries()) if (key !== "__route") query.set(key, value);
    for (const [key, value] of Object.entries(req.query || {})) if (key !== "__route" && value !== undefined) query.set(key, String(value));
    req.url = route + (query.toString() ? `?${query.toString()}` : "");
  }
  return app(req, res);
};
