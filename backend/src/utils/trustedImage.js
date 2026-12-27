// Keep approved image origins consistent with the enforced CSP.
const company = new Set(["https://akshsystems.com", "https://www.akshsystems.com"]);
const storage = "https://lthkiaxmygpcwdzakugp.supabase.co";
export function isTrustedImageUrl(value) {
  if (typeof value !== "string" || /[\\\u0000-\u0020]/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return !url.username && !url.password && (company.has(url.origin) ||
      (url.origin === storage && url.pathname.startsWith("/storage/v1/object/public/")));
  } catch { return false; }
}
