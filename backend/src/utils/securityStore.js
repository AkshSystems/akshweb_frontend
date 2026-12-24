import { config } from "../config.js";
import { supabase } from "../db/supabase.js";
import { createLocalLimiter,rateKey } from "./security.js";
const localLimit=createLocalLimiter();
export async function takeLimit(scope,value,limit){
  const key=rateKey(config.jwtSecret,scope,value);
  if(!config.security.database)return localLimit(key,limit);
  const {data,error}=await supabase.rpc("security_take_limit",{p_key:key,p_limit:limit});
  if(error)throw new Error("Security rate limit unavailable");
  return data===true;
}
export async function recordSecurity(event,adminId=null){
  // Structured event only; never log passwords, tokens, codes or form contents.
  console.info("[security]",{event,adminId});
  if(config.security.database){
    const {error}=await supabase.from("security_events").insert({event,admin_id:adminId});
    if(error)console.error("[security] audit persistence unavailable");
  }
}
export async function createSession(id,adminId,expiresAt){
  if(!config.security.database)return;
  const {error}=await supabase.from("security_sessions").insert({id,admin_id:adminId,expires_at:expiresAt});
  if(error)throw new Error("Session storage unavailable");
}
export async function checkSession(id,adminId){
  if(!config.security.database)return true;
  const {data,error}=await supabase.from("security_sessions").select("id").eq("id",id).eq("admin_id",adminId).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(error)throw new Error("Session storage unavailable");
  return Boolean(data);
}
export async function revokeSession(id){
  if(!config.security.database)return;
  const {error}=await supabase.from("security_sessions").delete().eq("id",id);
  if(error)throw new Error("Session revocation unavailable");
}
export async function claimTotp(adminId,step){
  const {data,error}=await supabase.rpc("security_claim_totp",{p_admin:adminId,p_step:step});
  if(error)throw new Error("MFA verification unavailable");
  return data===true;
}
