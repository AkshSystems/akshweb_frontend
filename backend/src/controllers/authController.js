import bcrypt from "bcrypt";
import { supabase } from "../db/supabase.js";
import { config } from "../config.js";
import { signAdminToken } from "../utils/token.js";
import { cookieOptions,SESSION_COOKIE,SESSION_SECONDS,newSessionId,matchTotp,decodeBase32 } from "../utils/security.js";
import { takeLimit,recordSecurity,createSession,revokeSession,claimTotp } from "../utils/securityStore.js";

const secure=()=>config.nodeEnv==="production"||process.env.VERCEL==="1";
const invalid=res=>res.status(401).json({error:"Invalid credentials or verification code"});
export async function login(req,res){
  res.set("Cache-Control","no-store");
  const email=String(req.body.email||"").trim().toLowerCase();
  const password=req.body.password;
  if(!await takeLimit("login-global","all",120)||!await takeLimit("login-account",email,10)){
    await recordSecurity("login_throttled");res.set("Retry-After","600");return res.status(429).json({error:"Too many sign-in attempts. Please wait and try again."});
  }
  const {data:admin,error}=await supabase.from("admins").select("id,email,name,password_hash").eq("email",email).maybeSingle();
  if(error)throw new Error("Authentication temporarily unavailable");
  // Work is performed even for non-existent accounts.
  const valid=admin?await bcrypt.compare(password,admin.password_hash):await bcrypt.hash(password,12).then(()=>false);
  if(!valid){await recordSecurity("login_failed");return invalid(res);}
  if(config.security.totpSecrets){
    let secret;
    try{const map=JSON.parse(config.security.totpSecrets);secret=Object.hasOwn(map,email)?map[email]:null;decodeBase32(secret);}catch{await recordSecurity("mfa_setup_required",admin.id);return res.status(503).json({error:"Administrator verification setup is required"});}
    if(!req.body.otp)return res.status(401).json({error:"Enter your authenticator code",mfaRequired:true});
    const step=matchTotp(secret,req.body.otp);
    if(step===null||!await claimTotp(admin.id,step)){await recordSecurity("mfa_failed",admin.id);return invalid(res);}
  }
  const sid=newSessionId();
  await createSession(sid,admin.id,new Date(Date.now()+SESSION_SECONDS*1000).toISOString());
  const token=signAdminToken(admin.id,sid,Boolean(config.security.totpSecrets));
  await recordSecurity("login_success",admin.id);
  res.cookie(SESSION_COOKIE,token,cookieOptions(secure()));
  res.status(200).json({expiresIn:SESSION_SECONDS,admin:{id:admin.id,_id:admin.id,email:admin.email,name:admin.name}});
}
export function me(req,res){res.status(200).json({admin:req.admin});}
export async function logout(req,res){
  await revokeSession(req.sessionId);
  await recordSecurity("logout",req.admin.id);
  const {maxAge,...options}=cookieOptions(secure());
  res.clearCookie(SESSION_COOKIE,options);
  res.status(204).send();
}
