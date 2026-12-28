import { sendAdminDocument } from "../backend/src/utils/adminDocument.js";
import { isAdminPath } from "../backend/src/utils/siteHeaders.js";
import { createApp } from "../backend/src/app.js";

let app;
export default function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  if (isAdminPath(url.pathname) || (["/api/index", "/api/index.js"].includes(url.pathname) && url.searchParams.get("__aksh_route") === "admin-document")) return sendAdminDocument(req,res);
  // Vercel's rewrite may present the original route or the function destination.
  if (url.pathname === "/sitemap-content.xml") {
    url.searchParams.delete("__aksh_route");
    req.url = "/api/seo/sitemap.xml" + url.search;
  } else if (url.pathname === "/api/index" || url.pathname === "/api/index.js") {
    const route = url.searchParams.get("__aksh_route");
    if (route !== null) {
      url.searchParams.delete("__aksh_route");
      url.pathname = "/api/" + route.replace(/^\/+/, "");
      req.url = url.pathname + url.search;
    }
  }
  app ||= createApp();
  return app(req, res);
}
