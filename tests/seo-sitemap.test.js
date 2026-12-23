import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
process.env.SUPABASE_URL="https://example.supabase.co";
process.env.SUPABASE_SECRET_KEY="test-placeholder-not-a-real-key";
process.env.JWT_SECRET="test-secret-only-not-for-production";
test("dynamic sitemap fetches only published blogs and open jobs, with valid URLs",async t=>{
  const orig=globalThis.fetch,calls=[];
  globalThis.fetch=async(input,init)=>{
    const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
    if(url.hostname!=="example.supabase.co")return orig(input,init);
    calls.push(url);
    if(url.pathname.endsWith("/blogs")){
      assert.equal(url.searchParams.get("published"),"eq.true");
      return Response.json([{id:"published-id",updated_at:"2026-01-01T00:00:00Z"},{id:"<bad>"}]);
    }
    if(url.pathname.endsWith("/jobs")){
      assert.equal(url.searchParams.get("is_open"),"eq.true");
      return Response.json([{id:"open-role",created_at:"2026-01-01T00:00:00Z"}]);
    }
    assert.fail("unexpected request "+url.pathname);
  };
  t.after(()=>{globalThis.fetch=orig;});
  const {default:handler}=await import("../api/index.js");
  const server=createServer(handler);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  t.after(()=>new Promise(r=>server.close(r)));
  const base="http://127.0.0.1:"+server.address().port;
  for (const path of ["/api/index?__aksh_route=seo/sitemap.xml","/sitemap-content.xml"]) {
  const resp=await orig(base+path);
  assert.equal(resp.status,200);
  assert.match(resp.headers.get("content-type"),/application\/xml/);
  const xml=await resp.text();
  assert.match(xml,/https:\/\/akshsystems.com\/blogs\/published-id/);
  assert.match(xml,/https:\/\/akshsystems.com\/career\/open-role/);
  assert.doesNotMatch(xml,/bad>/);
  }
  assert.equal(calls.length,4);
});
