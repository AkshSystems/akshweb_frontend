import { csrfHeaders } from "./helpers/csrf.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookieToken,cookieOptions,createLocalLimiter,matchTotp,rateKey,SESSION_SECONDS } from "../backend/src/utils/security.js";

process.env.SUPABASE_URL="https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY="test-placeholder-not-a-real-key";
process.env.JWT_SECRET="test-secret-only-not-for-production";
process.env.SECURITY_DB_ENABLED="false";
process.env.ADMIN_TOTP_SECRETS_JSON="";
process.env.TURNSTILE_SECRET_KEY="";

test("session cookie options and duplicate cookie rejection",()=>{
  assert.deepEqual(cookieOptions(true),{httpOnly:true,secure:true,sameSite:"strict",path:"/api",maxAge:1800000});
  assert.equal(cookieToken("other=x; aksh_admin_session=abc"),"abc");
  assert.equal(cookieToken("aksh_admin_session=a; aksh_admin_session=b"),null);
});

test("bounded approximate local throttling resets its window and hashes identifiers",()=>{
  let now=0;const take=createLocalLimiter({now:()=>now,windowMs:100,maxKeys:2});
  assert.equal(take("one",2),true);assert.equal(take("one",2),true);assert.equal(take("one",2),false);
  assert.equal(take("two",2),true);assert.equal(take("three",2),false);
  now=100;assert.equal(take("three",2),true);
  assert.match(rateKey("secret","scope","Test@Example.com"),/^[a-f0-9]{64}$/);
  assert.equal(rateKey("secret","scope","Test@Example.com"),rateKey("secret","scope","test@example.com"));
});

test("RFC 6238 SHA-1 test vector reduced to six digits",()=>{
  const secret=["GEZDGNBV","GY3TQOJQ","GEZDGNBV","GY3TQOJQ"].join(""); // RFC public test vector
  assert.equal(matchTotp(secret,"287082",59000),1);
  assert.equal(matchTotp(secret,"000000",59000),null);
  assert.throws(()=>matchTotp("invalid","287082",59000));
});

test("Turnstile verifies the action and hostname and rejects missing tokens",async()=>{
  const {validateTurnstile}=await import("../backend/src/middleware/publicFormSecurity.js");
  const options={secret:"test",token:"fixture",hosts:["example.com"],action:"contact"};
  assert.equal(await validateTurnstile({...options,secret:"",required:true}),false);
  assert.equal(await validateTurnstile({...options,secret:"",required:false}),true);
  assert.equal(await validateTurnstile({...options,token:""}),false);
  const response=async result=>validateTurnstile({...options,fetcher:async()=>Response.json(result)});
  assert.equal(await response({success:true,hostname:"example.com",action:"contact"}),true);
  assert.equal(await response({success:true,hostname:"other.example",action:"contact"}),false);
  assert.equal(await response({success:true,hostname:"example.com",action:"application"}),false);
  assert.equal(await response({success:false}),false);
});

test("admin login requires request origin protection; cookie session, draft filtering and logout",async t=>{
  const {createApp}=await import("../backend/src/app.js");
  const original=globalThis.fetch;
  const admin={id:"7a4240eb-db7f-40c2-8611-30c686989ed3",email:"qa@example.com",name:"QA",password_hash:await bcrypt.hash("fixture-password",4)};
  const draftId="c95354df-86c4-424d-a6e3-b44d126e0bef";
  globalThis.fetch=async(input,init)=>{
    const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
    if(url.hostname!=="example.supabase.co")return original(input,init);
    if(url.pathname.endsWith("/admins"))return Response.json(admin);
    for(const [table,flag] of [["blogs","published"],["jobs","is_open"],["services","is_active"]]){
      if(url.pathname.endsWith("/"+table)){
        const pub=url.searchParams.get(flag)==="eq.true";
        if(url.searchParams.has("id")){assert.ok(pub,"detail must filter inactive records");return Response.json(null);}
        return Response.json(pub?[{id:"public",title:"Public", [flag]:true}]:[{id:draftId,title:"Draft",[flag]:false}]);
      }
    }
    assert.fail("Unexpected database operation");
  };
  t.after(()=>{globalThis.fetch=original;});
  const server=createServer(createApp());await new Promise(r=>server.listen(0,"127.0.0.1",r));t.after(()=>new Promise(r=>server.close(r)));
  const base="http://127.0.0.1:"+server.address().port+"/api";
  const payload={email:admin.email,password:"fixture-password"};
  const post=async(path,body,headers={})=>original(base+path,{method:"POST",headers:{"Content-Type":"application/json",...headers,...(await csrfHeaders(base,original,headers.Cookie))},body:JSON.stringify(body)});
  assert.equal((await post("/auth/login",payload,{Origin:"https://evil.example"})).status,403);
  assert.equal((await original(base+"/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)})).status,403);
  const bad=await post("/auth/login",{...payload,password:"private"});
  assert.equal(bad.status,422);assert.ok(!(await bad.text()).includes("private"));
  const response=await post("/auth/login",payload);
  assert.equal(response.status,200);const login=await response.json();assert.equal(login.token,undefined);assert.equal(login.expiresIn,SESSION_SECONDS);
  const cookie=response.headers.get("set-cookie");assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Strict/);
  const session=cookie.split(";")[0];
  const me=await original(base+"/auth/me",{headers:{Cookie:session}});assert.equal(me.status,200);assert.equal(me.headers.get("cache-control"),"no-store");
  const legacy=jwt.sign({sub:admin.id},process.env.JWT_SECRET,{expiresIn:"7d"});
  assert.equal((await original(base+"/auth/me",{headers:{Authorization:"Bearer "+legacy}})).status,401);
  for(const [table,flag] of [["blogs","published"],["jobs","open"],["services","active"]]){
    const data=await original(base+"/"+table+"?"+flag+"=false").then(r=>r.json());
    assert.equal(data[0].title,"Public");
    assert.equal((await original(base+"/"+table+"?admin=true")).status,401);
    const adminRows=await original(base+"/"+table+"?admin=true",{headers:{Cookie:session}}).then(r=>r.json());
    assert.equal(adminRows[0].title,"Draft");
    assert.equal((await original(base+"/"+table+"/"+draftId)).status,404);
  }
  assert.equal((await post("/auth/logout",{}, {Cookie:session,Origin:"https://evil.example"})).status,403);
  const out=await post("/auth/logout",{}, {Cookie:session});assert.equal(out.status,204);assert.match(out.headers.get("set-cookie"),/Expires=Thu, 01 Jan 1970/);
});


test("enabling MFA invalidates legacy password-only sessions and preserves verified sessions",async()=>{
  const {config}=await import("../backend/src/config.js");
  const {signAdminToken,verifyAdminToken}=await import("../backend/src/utils/token.js");
  const previous=config.security.totpSecrets;
  try {
    config.security.totpSecrets="";
    const passwordOnly=signAdminToken("fixture-admin","fixture-session");
    assert.equal(verifyAdminToken(passwordOnly).mfa,false);
    config.security.totpSecrets='{"qa@example.com":"GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"}';
    assert.throws(()=>verifyAdminToken(passwordOnly),/MFA required/);
    const verified=signAdminToken("fixture-admin","fixture-mfa-session",true);
    assert.equal(verifyAdminToken(verified).mfa,true);
  } finally {config.security.totpSecrets=previous;}
});

test("deployed JWT secret has stricter byte minimum",async()=>{
  const {validJwtSecret,isDeployed}=await import("../backend/src/config.js");
  assert.equal(validJwtSecret("a".repeat(16),false),true);
  assert.equal(validJwtSecret("a".repeat(31),true),false);
  assert.equal(validJwtSecret("a".repeat(32),true),true);
  assert.equal(validJwtSecret(" ".repeat(32),true),false);
  assert.equal(isDeployed({VERCEL:"1"}),true);
  assert.equal(isDeployed({NODE_ENV:"production"}),true);
  assert.equal(isDeployed({NODE_ENV:"development"}),false);
});

test("missing Turnstile configuration refuses deployed form submissions before database or mail",async()=>{
  const {botCheck}=await import("../backend/src/middleware/publicFormSecurity.js");
  const prev=process.env.VERCEL;
  process.env.VERCEL="1";
  try {
    let status,body,continued=false;
    const res={status(n){status=n;return this;},json(value){body=value;return this;}};
    await botCheck("contact")({body:{}},res,()=>{continued=true;});
    assert.equal(status,503);assert.match(body.error,/temporarily unavailable/);assert.equal(continued,false);
  } finally { if(prev===undefined)delete process.env.VERCEL;else process.env.VERCEL=prev; }
});
