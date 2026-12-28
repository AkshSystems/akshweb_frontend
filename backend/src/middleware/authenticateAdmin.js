import { supabase } from "../db/supabase.js";
import { verifyAdminToken } from "../utils/token.js";
import { cookieToken,safeMethod,verifyRequest } from "../utils/security.js";
import { verifyCsrf } from "../utils/csrf.js";
import { requiresAdminMfa, adminTotpSecret } from "../utils/adminMfa.js";
import { checkSession,recordSecurity } from "../utils/securityStore.js";

export async function authenticateAdmin(req,res,next){
  res.set("Cache-Control","no-store");
  const token=cookieToken(req.headers.cookie);
  if(!token)return res.status(401).json({error:"Authentication required"});
  let payload;
  try{payload=verifyAdminToken(token);}catch{return res.status(401).json({error:"Invalid or expired session"});}
  if(!safeMethod(req.method)){
    let permitted=false;verifyRequest(req,res,()=>{permitted=true;});if(!permitted)return;
    permitted=false;verifyCsrf(req,res,()=>{permitted=true;});if(!permitted)return;
  }
  if(!await checkSession(payload.jti,payload.sub))return res.status(401).json({error:"Invalid or expired session"});
  const {data:admin,error}=await supabase.from("admins").select("id, email, name").eq("id",payload.sub).maybeSingle();
  if(error||!admin)return res.status(401).json({error:"Invalid or expired session"});
  if(requiresAdminMfa()){
    try{adminTotpSecret(admin.email);}catch{return res.status(401).json({error:"Administrator verification setup required"});}
  }
  req.admin={id:admin.id,_id:admin.id,email:admin.email,name:admin.name,mfaVerified:payload.mfa===true};
  req.sessionId=payload.jti;
  if(!safeMethod(req.method))await recordSecurity("admin_write_attempt",admin.id);
  next();
}
export function optionalAdminRead(req,res,next){
  if(req.query.admin==="true")return authenticateAdmin(req,res,next);
  if(req.query.admin!==undefined)return res.status(400).json({error:"Invalid view"});
  next();
}
