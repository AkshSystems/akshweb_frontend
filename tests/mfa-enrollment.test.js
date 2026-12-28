import { csrfHeaders } from "./helpers/csrf.js";
// Isolated integration: no real credentials, database, or mail.
import test from "node:test";
import assert from "node:assert/strict";
import {createHmac,randomBytes} from "node:crypto";
import {createServer} from "node:http";
import bcrypt from "bcrypt";
import {decodeBase32,matchTotp} from "../backend/src/utils/security.js";

const admin={id:"7a4240eb-db7f-40c2-8611-30c686989ed3",email:"qa@example.com",name:"QA"};
// Generate a fresh fixture seed per execution, never commit an enrolled secret.
const bits=[...randomBytes(20)].map(byte=>byte.toString(2).padStart(8,"0")).join("");
const secret=bits.match(/.{5}/g).map(group=>"ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"[parseInt(group,2)]).join("");
process.env.SUPABASE_URL="https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY="fixture-only";
process.env.JWT_SECRET="fixture-only-isolated-not-production";
process.env.SECURITY_DB_ENABLED="true";
process.env.ADMIN_TOTP_SECRETS_JSON=JSON.stringify({[admin.email]:secret});

test("enrolled admin requires valid TOTP, rejects replay and authenticates a verified session",async t=>{
  admin.password_hash=await bcrypt.hash("fixture-password",4);
  const original=globalThis.fetch, claims=new Set(),sessions=new Set();
  globalThis.fetch=async(input,init={})=>{
    const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
    if(url.hostname!=="example.supabase.co")return original(input,init);
    const path=url.pathname;
    if(path.endsWith("/admins"))return Response.json(admin);
    if(path.endsWith("/security_take_limit"))return Response.json(true);
    if(path.endsWith("/security_claim_totp")){
      const {p_step}=JSON.parse(init.body);
      if(claims.has(p_step))return Response.json(false);
      claims.add(p_step);return Response.json(true);
    }
    if(path.endsWith("/contacts") && init.method==="HEAD")return new Response(null,{status:200});
    if(path.endsWith("/security_events")){
      if(init.method==="POST")return new Response(null,{status:201});
      if(init.method==="HEAD")return new Response(null,{status:200,headers:{"Content-Range":"0-0/1"}});
      return Response.json([{event:"login_success",created_at:new Date().toISOString(),admin_id:"must-not-be-returned"}]);
    }
    if(path.endsWith("/security_sessions")){
      if(init.method==="HEAD")return new Response(null,{status:200,headers:{"Content-Range":"0-0/1"}});
      if(init.method==="POST"){
        const row=JSON.parse(init.body);sessions.add(row.id);
        return new Response(null,{status:201});
      }
      const id=url.searchParams.get("id")?.replace(/^eq\./,"");
      if(init.method==="DELETE"){sessions.delete(id);return new Response(null,{status:204});}
      return Response.json(sessions.has(id)?{id}:null);
    }
    assert.fail("Unexpected fixture DB operation");
  };
  t.after(()=>{globalThis.fetch=original;});
  const {createApp}=await import("../backend/src/app.js");
  const server=createServer(createApp());
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  t.after(()=>new Promise(r=>server.close(r)));
  const base="http://127.0.0.1:"+server.address().port+"/api";
  const post=async(otp)=>original(base+"/auth/login",{method:"POST",headers:{"Content-Type":"application/json",...(await csrfHeaders(base,original))},body:JSON.stringify({email:admin.email,password:"fixture-password",...(otp?{otp}:{})})});
  const {config}=await import("../backend/src/config.js");
  const {signAdminToken,verifyAdminToken}=await import("../backend/src/utils/token.js");
  const oldEnv=config.nodeEnv, savedMap=config.security.totpSecrets;
  try {
    config.nodeEnv="production";
    config.security.totpSecrets="";
    const missing=await post();assert.equal(missing.status,503);assert.equal(missing.headers.get("set-cookie"),null);
    assert.throws(()=>verifyAdminToken(signAdminToken(admin.id,"legacy-session",false)),/MFA required/);
    config.security.totpSecrets="{}";
    assert.equal((await post()).status,503);
    config.security.totpSecrets="not-json";
    assert.equal((await post()).status,503);
  } finally {config.nodeEnv=oldEnv;config.security.totpSecrets=savedMap;}
  const noOtp=await post();assert.equal(noOtp.status,401);assert.equal((await noOtp.json()).mfaRequired,true);assert.equal(noOtp.headers.get("set-cookie"),null);
  const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const digest=createHmac("sha1",decodeBase32(secret)).update(counter).digest(),offset=digest[digest.length-1]&15;
  const otp=String((digest.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,"0");
  let candidate=0;while(matchTotp(secret,String(candidate).padStart(6,"0"))!==null)candidate++;
  const wrong=await post(String(candidate).padStart(6,"0"));assert.equal(wrong.status,401);assert.equal(wrong.headers.get("set-cookie"),null);
  const valid=await post(otp);assert.equal(valid.status,200);
  const cookie=valid.headers.get("set-cookie").split(";")[0];
  const me=await original(base+"/auth/me",{headers:{Cookie:cookie}});assert.equal(me.status,200);
  const monitor=()=>original(base+"/admin/monitoring",{headers:{Cookie:cookie,"X-Aksh-Request":"1"}});
  assert.equal((await original(base+"/admin/monitoring",{headers:{"X-Aksh-Request":"1"}})).status,401);
  const snapshot=await monitor();assert.equal(snapshot.status,200);assert.match(snapshot.headers.get("cache-control"),/no-store/);
  const data=await snapshot.json();assert.equal(data.database.status,"reachable");assert.equal(data.security.mfaVerified,true);
  assert.equal(data.security.activeSessions,1);assert.equal(data.security.failedAttempts24h,1);
  assert.equal(data.security.events[0].event,"login_success");assert.equal(data.security.events[0].admin_id,undefined);
  assert.equal(data.email.delivery,"not_tested");
  try{config.nodeEnv="production";config.security.totpSecrets="";assert.equal((await monitor()).status,401);}
  finally{config.nodeEnv=oldEnv;config.security.totpSecrets=savedMap;}
  const replay=await post(otp);assert.equal(replay.status,401);assert.equal(replay.headers.get("set-cookie"),null);
  const logout=await original(base+"/auth/logout",{method:"POST",headers:{...(await csrfHeaders(base,original,cookie)),"Content-Type":"application/json"},body:"{}"});assert.equal(logout.status,204);
  assert.equal((await original(base+"/auth/me",{headers:{Cookie:cookie}})).status,401);
});
