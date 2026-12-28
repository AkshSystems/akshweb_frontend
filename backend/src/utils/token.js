import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { requiresAdminMfa } from "./adminMfa.js";
import { SESSION_SECONDS } from "./security.js";
const claims={issuer:"akshsystems-admin",audience:"akshsystems-console"};
export function signAdminToken(adminId,sessionId, mfaVerified = false){
  return jwt.sign({mfa: mfaVerified === true},config.jwtSecret,{...claims,algorithm:"HS256",subject:adminId,jwtid:sessionId,expiresIn:SESSION_SECONDS});
}
export function verifyAdminToken(token){
  const payload=jwt.verify(token,config.jwtSecret,{...claims,algorithms:["HS256"],maxAge:SESSION_SECONDS});
  if(typeof payload.sub!=="string"||typeof payload.jti!=="string")throw new Error("Invalid session claims");
  if(requiresAdminMfa() && payload.mfa!==true)throw new Error("MFA required");
  return payload;
}
