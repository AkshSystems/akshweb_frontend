import { performance } from "node:perf_hooks";
import { config } from "../config.js";
import { supabase } from "../db/supabase.js";
import { mailConfigurationError } from "../utils/mailTransport.js";
import { requiresAdminMfa } from "../utils/adminMfa.js";

const SECURITY_EVENTS = ["login_failed","login_throttled","mfa_setup_required","mfa_failed","login_success","logout","admin_write_attempt"];
async function measured(query) {
  const start = performance.now();
  try {
    const result = await query.abortSignal(AbortSignal.timeout(6000));
    return result.error ? null : {...result, latencyMs: Math.round(performance.now() - start)};
  } catch { return null; }
}
const count = (result) => Number.isInteger(result?.count) ? result.count : null;

// Read-only snapshot; never returns secrets, account identifiers or enquiry contents.
export async function getMonitoring(req,res) {
  res.set("Cache-Control","private, no-store");
  const now = new Date(), since = new Date(now.getTime() - 86400000).toISOString();
  const failedTypes = ["login_failed","login_throttled","mfa_failed","mfa_setup_required"];
  const status = measured(supabase.from("contacts").select("id",{head:true}).limit(1));
  const metrics = config.security.database ? await Promise.all([
    status,
    measured(supabase.from("security_sessions").select("id",{head:true,count:"exact"}).gt("expires_at",now.toISOString())),
    measured(supabase.from("security_events").select("id",{head:true,count:"exact"}).gte("created_at",since).in("event",failedTypes)),
    measured(supabase.from("security_events").select("id",{head:true,count:"exact"}).gte("created_at",since).eq("event","login_success")),
    measured(supabase.from("security_events").select("event,created_at").gte("created_at",since).order("created_at",{ascending:false}).limit(12)),
  ]) : [await status,null,null,null,null];
  const [db,sessions,failures,successes,history] = metrics;
  return res.json({
    checkedAt: now.toISOString(),
    api: {status:"reachable"},
    database: {status: db ? "reachable" : "unavailable", latencyMs: db?.latencyMs ?? null},
    email: {configured: !mailConfigurationError(config.mail), delivery:"not_tested"},
    turnstile: {configured: Boolean(config.security.turnstileSecret && config.security.turnstileHosts.length)},
    security: {
      mfaRequired: requiresAdminMfa(), mfaVerified: req.admin.mfaVerified === true,
      persistentSessions: config.security.database,
      activeSessions: count(sessions), failedAttempts24h: count(failures), successfulLogins24h: count(successes),
      events: history && Array.isArray(history.data) ? history.data.filter(row=>SECURITY_EVENTS.includes(row.event)).map(row=>({event:row.event,createdAt:row.created_at})) : null,
    },
  });
}
