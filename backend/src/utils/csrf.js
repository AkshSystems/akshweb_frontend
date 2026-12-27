import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { config } from "../config.js";
import { cookieToken } from "./security.js";

const secure = config.nodeEnv === "production" || process.env.VERCEL === "1";
const name = secure ? "__Host-aksh_csrf" : "aksh_csrf";
const noncePattern = /^[A-Za-z0-9_-]{43}$/;
const tokenPattern = /^[a-f0-9]{64}$/;

function browserNonce(req) {
  const values = (req.headers.cookie || "").split(";").map(v => v.trim())
    .filter(v => v.startsWith(name + "=")).map(v => v.slice(name.length + 1));
  return values.length === 1 && noncePattern.test(values[0]) ? values[0] : null;
}

// Signed, browser-bound token; login/logout changes the session binding.
// Domain separation prevents reuse of the JWT signing key across protocols.
function sign(req, nonce) {
  return createHmac("sha256", config.jwtSecret)
    .update("aksh-csrf-v1:" + JSON.stringify([nonce, cookieToken(req.headers.cookie) || ""]))
    .digest("hex");
}

export function issueCsrf(req, res) {
  res.set("Cache-Control", "no-store");
  let nonce = browserNonce(req);
  if (!nonce) {
    nonce = randomBytes(32).toString("base64url");
    res.cookie(name, nonce, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 3600000 });
  }
  return res.json({ token: sign(req, nonce) });
}

export function verifyCsrf(req, res, next) {
  const nonce = browserNonce(req);
  const token = req.get("X-CSRF-Token") || "";
  if (!nonce || !tokenPattern.test(token) ||
      !timingSafeEqual(Buffer.from(token, "hex"), Buffer.from(sign(req, nonce), "hex"))) {
    return res.status(403).json({ error: "Request verification failed. Please try again." });
  }
  next();
}
