import test from "node:test";
import assert from "node:assert/strict";
import { createAnalytics, analyticsPath, safeReferrer } from "../src/analytics/analytics.js";
function fixture(host="akshsystems.com"){
  const scripts=[],calls=[];
  const w={location:{protocol:"https:",hostname:host,pathname:"/"},document:{referrer:"https://google.com/search?q=private",cookie:"",head:{append:s=>scripts.push(s)},createElement:()=>({})},gtag:(...args)=>calls.push(args)};
  return {w,scripts,calls,a:createAnalytics(w)};
}
test("no tag before opt-in, on admin, or on previews",()=>{
  for(const choice of [null,"declined"]){const f=fixture();f.a.page(choice,"/");f.a.event("generate_lead");assert.equal(f.scripts.length,0);assert.equal(f.calls.length,0);}
  const p=fixture("preview.vercel.app");p.a.page("accepted","/");assert.equal(p.scripts.length,0);
  const f=fixture();f.a.page("accepted","/admin");assert.equal(f.scripts.length,0);
});
test("consented route events are deduplicated, scoped and stripped of query and personal fields",()=>{
  const {w,a,scripts,calls}=fixture();
  a.page("accepted","/");a.page("accepted","/");
  w.location.pathname="/contact";a.page("accepted","/contact");a.event("generate_lead");a.event("unapproved");
  assert.equal(scripts.length,1);
  const events=calls.filter(c=>c[0]==="event");
  assert.deepEqual(events.map(c=>c[1]),["page_view","page_view","generate_lead"]);
  assert.equal(events[0][2].page_referrer,"https://google.com/");
  assert.equal(events[2][2].page_location,"https://akshsystems.com/contact");
  assert.equal(analyticsPath("/contact?name=private"),null);
  assert.equal(analyticsPath("/blogs/abc-123"),"/blogs/article");
  assert.equal(safeReferrer("https://example.com/private?email=private"),"https://example.com/");
  a.revoke();a.event("generate_lead");assert.equal(calls.filter(c=>c[0]==="event").length,3);
  assert.equal(w["ga-disable-G-Q29BCM5GW6"],true);
});
