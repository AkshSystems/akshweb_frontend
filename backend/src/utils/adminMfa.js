import { config } from "../config.js";
import { decodeBase32 } from "./security.js";

// Deployed admin accounts must never silently fall back to password-only auth.
export function requiresAdminMfa() {
  return config.nodeEnv === "production" || process.env.VERCEL === "1" || Boolean(config.security.totpSecrets);
}

export function adminTotpSecret(email) {
  if (!config.security.database || !config.supabase.secretKey) throw new Error("MFA security storage unavailable");
  const map = JSON.parse(config.security.totpSecrets || "{}");
  const key = String(email || "").trim().toLowerCase();
  const secret = map && typeof map === "object" && !Array.isArray(map) && Object.hasOwn(map, key) ? map[key] : null;
  if (typeof secret !== "string") throw new Error("MFA enrollment unavailable");
  decodeBase32(secret);
  return secret;
}
