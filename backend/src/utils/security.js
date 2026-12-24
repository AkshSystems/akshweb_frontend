import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const SESSION_SECONDS=1800;
export const SESSION_COOKIE="aksh_admin_session";
export const safeMethod=method=>["GET","HEAD","OPTIONS"].includes(method);
export function cookieToken(header=""){
  const matches=header.split(";").map(s=>s.trim()).filter(s=>s.startsWith(SESSION_COOKIE+"="));
  return matches.length===1?matches[0].slice(SESSION_COOKIE.length+1):null;
}
export function cookieOptions(secure){
  return {httpOnly:true,secure,sameSite:"strict",path:"/api",maxAge:SESSION_SECONDS*1000};
}
export function verifyRequest(req,res,next){
  if(req.get("X-Aksh-Request")!=="1" || ["cross-site","same-site"].includes(req.get("Sec-Fetch-Site"))){
    return res.status(403).json({error:"Request origin not permitted"});
  }
  const origin=req.get("Origin");
  if(origin){
    try {
      const u=new URL(origin);
      if(!["http:","https:"].includes(u.protocol)||u.host!==req.get("Host"))throw new Error();
    } catch {return res.status(403).json({error:"Request origin not permitted"});}
  }
  next();
}
export function rateKey(secret,scope,value){
  return createHmac("sha256",secret).update(scope+":"+String(value).trim().toLowerCase()).digest("hex");
}
export function newSessionId(){return randomUUID();}
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function decodeBase32(secret){
  const value=String(secret||"").toUpperCase().replace(/=+$/,"");
  if(!/^[A-Z2-7]+$/.test(value)||value.length<32||value.length>128)throw new Error("Invalid TOTP setup");
  let bits=0,acc=0;const bytes=[];
  for(const ch of value){acc=(acc<<5)|alphabet.indexOf(ch);bits+=5;if(bits>=8){bytes.push((acc>>>(bits-8))&255);bits-=8;}}
  return Buffer.from(bytes);
}
// RFC 6238, SHA-1, 6 digits, 30 second timestep; return matched step for replay checks.
export function matchTotp(secret,code,now=Date.now()){
  if(typeof code!=="string"||!/^\d{6}$/.test(code))return null;
  const key=decodeBase32(secret),step=Math.floor(now/30000);
  for(const offset of [0,-1,1]){
    const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(step+offset));
    const digest=createHmac("sha1",key).update(counter).digest();
    const pos=digest[digest.length-1]&15;
    const expected=String((digest.readUInt32BE(pos)&0x7fffffff)%1000000).padStart(6,"0");
    if(timingSafeEqual(Buffer.from(code),Buffer.from(expected)))return step+offset;
  }
  return null;
}
export function createLocalLimiter({now=Date.now,windowMs=600000,maxKeys=10000}={}){
  let start=now(),counts=new Map();
  return (key,limit)=>{
    const time=now();
    if(time-start>=windowMs){start=time;counts=new Map();}
    if(!counts.has(key)&&counts.size>=maxKeys)return false;
    const count=counts.get(key)||0;
    if(count>=limit)return false;
    counts.set(key,count+1);return true;
  };
}
