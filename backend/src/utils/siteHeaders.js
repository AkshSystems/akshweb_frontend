// Keep these policies aligned with vercel.json. Public pages use external CSS.
// The admin document uses a separate, per-response style nonce.
export const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com https://challenges.cloudflare.com",
  "script-src-attr 'none'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' https://akshsystems.com https://www.akshsystems.com https://lthkiaxmygpcwdzakugp.supabase.co https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com data:",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://analytics.google.com https://region1.analytics.google.com https://www.googletagmanager.com https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self'",
  "media-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");
export function adminCsp(nonce) {
  if (!/^[A-Za-z0-9+/]{22}==$/.test(nonce)) throw new Error("Invalid CSP nonce");
  return [
    "default-src 'self'", "script-src 'self'", "script-src-attr 'none'",
    "style-src 'self' https://fonts.googleapis.com",
    `style-src-elem 'self' 'nonce-${nonce}' https://fonts.googleapis.com`,
    // MUI dialog transitions, ripple effects and dynamic dimensions need attributes.
    "style-src-attr 'unsafe-inline'", "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' https://akshsystems.com https://www.akshsystems.com https://lthkiaxmygpcwdzakugp.supabase.co data:",
    "connect-src 'self'", "frame-src 'none'", "worker-src 'self'", "media-src 'self'",
    "manifest-src 'self'", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'",
  ].join("; ");
}
export const HSTS = "max-age=63072000";
export const PUBLIC_ORIGIN = "https://akshsystems.com";
export const PRIVATE_CACHE = "private, no-store, max-age=0, must-revalidate";
export function isAdminPath(path) {
  return /^\/admin(?:\.html|\/|$)/i.test(path);
}
