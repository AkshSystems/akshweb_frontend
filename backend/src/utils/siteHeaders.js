// Keep these policies aligned with vercel.json. Public pages use external CSS.
// Only the isolated admin document needs runtime MUI/Emotion styles.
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
export const ADMIN_CSP = SITE_CSP.replace("style-src 'self'", "style-src 'self' 'unsafe-inline'");
export const PUBLIC_ORIGIN = "https://akshsystems.com";
export const PRIVATE_CACHE = "private, no-store, max-age=0, must-revalidate";
export function isAdminPath(path) {
  return /^\/admin(?:\.html|\/|$)/i.test(path);
}
