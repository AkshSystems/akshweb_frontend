// Keep this policy aligned with vercel.json. MUI/Emotion generates style
// elements at runtime, and public CMS images may be hosted on HTTPS origins.
export const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com https://challenges.cloudflare.com",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' https: data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "media-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");
export const PUBLIC_ORIGIN = "https://akshsystems.com";
export const PRIVATE_CACHE = "private, no-store, max-age=0, must-revalidate";
export function isAdminPath(path) {
  return /^\/admin(?:\.html|\/|$)/i.test(path);
}
