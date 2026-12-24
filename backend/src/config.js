export function parseOrigins(raw, production = process.env.NODE_ENV === "production") {
  const origins = (raw || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  // Both verified company domains must work, even if only one is configured.
  const companyOrigins = ["https://akshsystems.com", "https://www.akshsystems.com"];
  if (production || companyOrigins.some((origin) => origins.includes(origin))) {
    origins.push(...companyOrigins);
  }
  if (!origins.length && !production) origins.push("http://localhost:5173");
  return [...new Set(origins)];
}

export function readMailConfig(env = process.env) {
  const port = Number(env.MAIL_PORT || 587);
  const fromAddress = env.MAIL_FROM_ADDRESS?.trim() || "";
  return {
    provider: "smtp",
    host: env.MAIL_HOST?.trim(),
    port,
    secure: env.MAIL_SECURE === undefined || env.MAIL_SECURE === ""
      ? port === 465
      : env.MAIL_SECURE.trim().toLowerCase() === "true",
    user: env.MAIL_USER?.trim(),
    authMethod: env.MAIL_AUTH_METHOD?.trim().toUpperCase() || undefined,
    pass: env.MAIL_PASS,
    fromName: env.MAIL_FROM_NAME?.trim() || "Aksh Systems",
    fromAddress,
    replyTo: env.MAIL_REPLY_TO?.trim() || fromAddress,
    notifyTo: env.MAIL_NOTIFY_TO?.trim() || fromAddress,
  };
}

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || "development",
  clientOrigin: parseOrigins(process.env.CLIENT_ORIGIN),
  supabase: {
    url: process.env.SUPABASE_URL,
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: process.env.SUPABASE_SECRET_KEY,
    jwksUrl: process.env.SUPABASE_JWKS_URL,
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: "30m",
  security: {
    database: process.env.SECURITY_DB_ENABLED === "true",
    totpSecrets: process.env.ADMIN_TOTP_SECRETS_JSON || "",
    turnstileSecret: process.env.TURNSTILE_SECRET_KEY || "",
    turnstileHosts: (process.env.TURNSTILE_HOSTNAMES || "akshsystems.com,www.akshsystems.com").split(",").map(x=>x.trim()).filter(Boolean),
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 12),
  mail: readMailConfig(),
};

export function assertAuthEnv() {
  if(config.security.totpSecrets && !config.security.database)throw new Error("MFA requires SECURITY_DB_ENABLED");
  if(config.security.database && !config.supabase.secretKey)throw new Error("Security storage requires server-only Supabase key");
  if (!config.jwtSecret || config.jwtSecret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set (recommended: at least 32 random characters)"
    );
  }
  if (!config.supabase.url || (!config.supabase.secretKey && !config.supabase.publishableKey)) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_PUBLISHABLE_KEY) must be set in .env"
    );
  }
}
