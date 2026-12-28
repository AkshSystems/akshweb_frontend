import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SITE_CSP, adminCsp, HSTS, PRIVATE_CACHE, PUBLIC_ORIGIN, isAdminPath } from "../backend/src/utils/siteHeaders.js";
const config=JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
const header=(rule,key)=>rule.headers.find(h=>h.key.toLowerCase()===key.toLowerCase())?.value;
test("Vercel and isolated server enforce identical CSP with strict JavaScript sources",()=>{
  for(const source of ["/","/((?!admin(?:\\.html|/|$)).+)"]){
    const rule=config.headers.find(x=>x.source===source);
    assert.equal(header(rule,"Content-Security-Policy"),SITE_CSP);
    assert.equal(header(rule,"Content-Security-Policy-Report-Only"),undefined);
  }
  for(const source of ["/admin","/admin.html","/admin/:path*"]){
    assert.equal(header(config.headers.find(x=>x.source===source),"Content-Security-Policy"),undefined);
    assert.ok(config.rewrites.some(x=>x.source===source && x.destination.includes("admin-document")));
  }
  assert.equal(header(config.headers.find(x=>x.source==="/:path*"),"Content-Security-Policy"),undefined);
  assert.ok(!SITE_CSP.includes("'unsafe-inline'"));
  const admin=Object.fromEntries(adminCsp("a".repeat(22)+"==").split(";").map(d=>d.trim().split(/\s+/)).map(([k,...v])=>[k,v]));
  assert.deepEqual(admin["script-src"],["'self'"]);
  assert.deepEqual(admin["connect-src"],["'self'"]);
  assert.ok(admin["style-src-elem"].includes("'nonce-"+"a".repeat(22)+"=='"));
  assert.ok(!admin["style-src"].includes("'unsafe-inline'"));
  assert.deepEqual(admin["style-src-attr"],["'unsafe-inline'"]);
  assert.throws(()=>adminCsp("invalid"));
  assert.equal(header(config.headers.find(x=>x.source==="/:path*"),"Strict-Transport-Security"),HSTS);
  const directives=Object.fromEntries(SITE_CSP.split(";").map(d=>d.trim().split(/\s+/)).map(([k,...v])=>[k,v]));
  assert.deepEqual(directives["default-src"],["'self'"]);
  assert.deepEqual(directives["script-src-attr"],["'none'"]);
  for(const forbidden of ["'unsafe-inline'","'unsafe-eval'","*","https:","http:"])assert.ok(!directives["script-src"].includes(forbidden));
  assert.ok(directives["script-src"].includes("https://www.googletagmanager.com"));
  assert.ok(directives["script-src"].includes("https://challenges.cloudflare.com"));
  assert.deepEqual(directives["frame-ancestors"],["'none'"]);
  assert.deepEqual(directives["object-src"],["'none'"]);
  for (const key of ["connect-src","img-src","worker-src"]) assert.ok(directives[key].every(v=>!v.includes("*") && !["https:","http:","blob:"].includes(v)),key);
});
test("public static CORS never creates a wildcard or overrides the API",()=>{
  const rule=config.headers.find(r=>r.source==="/((?!api(?:/|$)).*)");
  assert.equal(header(rule,"Access-Control-Allow-Origin"),PUBLIC_ORIGIN);
  const matcher=/^\/((?!api(?:\/|$)).*)$/;
  assert.ok(matcher.test("/about"));
  assert.ok(matcher.test("/sitemap.xml"));
  assert.ok(!matcher.test("/api/contacts"));
  assert.ok(!matcher.test("/api"));
  assert.equal(header(config.headers.find(r=>r.source==="/api/:path*"),"Access-Control-Allow-Origin"),undefined);
});
test("admin routes are never cacheable; ordinary public routes retain caching",()=>{
  for(const source of ["/admin","/admin.html","/admin/:path*"]){
    assert.equal(header(config.headers.find(r=>r.source===source),"Cache-Control"),PRIVATE_CACHE);
  }
  for(const path of ["/admin","/admin.html","/admin/x"])assert.equal(isAdminPath(path),true);
  for(const path of ["/","/about","/administrator"])assert.equal(isAdminPath(path),false);
});
test("all interactive form components declare POST, including MUI login",()=>{
  const files=["ContactPage.jsx","HomePage.jsx","JobDetailPage.jsx","AdminDashboardPage.jsx","admin/AdminShared.jsx","admin/ManageBlogs.jsx","admin/ManageJobs.jsx","admin/ManageTestimonials.jsx","admin/ManageServices.jsx","admin/ViewContacts.jsx"];
  for(const file of files){
    const text=readFileSync(new URL("../src/pages/"+file,import.meta.url),"utf8");
    const tags=text.match(/<form\b[^>]*>|<Box\s+component="form"[^>]*>/g)||[];
    assert.ok(tags.length,file);
    for(const tag of tags)assert.match(tag,/\bmethod="post"/,file);
  }
});
