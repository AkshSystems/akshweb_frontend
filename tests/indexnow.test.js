import test from "node:test";
import assert from "node:assert/strict";
import { safeUrl,changedPaths,verifyAndSubmit,KEY_PATH,RELEASE_PATH } from "../scripts/indexnow.mjs";
import { STATIC_PATHS,SITE } from "../src/seo/metadata.js";
const commit="a".repeat(40),key="b".repeat(32);
test("IndexNow only accepts canonical public URLs and maps changed pages",()=>{
  assert.equal(safeUrl("/about"),SITE+"/about");
  assert.equal(safeUrl("/blogs/abc-123"),SITE+"/blogs/abc-123");
  for(const p of ["/admin","/api/contacts","/app-shell","/services/catalog/abc","/contact?email=x","/about#x","https://other.com/","/about/"])assert.throws(()=>safeUrl(p));
  assert.deepEqual(changedPaths(["src/pages/HomePage.jsx","docs/SEO.md"]),["/"]);
  assert.equal(changedPaths(["src/content/buyerGuides.js"]).length,6);
  assert.deepEqual(changedPaths(["public/indexnow-key.txt"]),STATIC_PATHS);
  assert.deepEqual(changedPaths(["docs/SEO.md","src/analytics/analytics.js"]),[]);
});
test("IndexNow requires the exact deployed commit and key before submitting deduplicated URLs",async()=>{
  const calls=[];
  const fetcher=async(url,opts)=>{
    calls.push({url,opts});
    if(url.includes(RELEASE_PATH))return Response.json({commit});
    if(url.includes(KEY_PATH))return new Response(key);
    assert.equal(url,"https://api.indexnow.org/indexnow");
    assert.deepEqual(JSON.parse(opts.body),{host:"akshsystems.com",key,keyLocation:SITE+KEY_PATH,urlList:[SITE+"/",SITE+"/about"]});
    return new Response(null,{status:202});
  };
  assert.deepEqual(await verifyAndSubmit({commit,key,paths:["/","/about","/about"],fetcher,attempts:1}),{status:"key-validation-pending",httpStatus:202,count:2});
  assert.equal(calls.length,3);
});
test("IndexNow never posts for stale deployment, wrong key, or no changes",async()=>{
  let posts=0;
  const stale=async(url,opts)=>{if(opts.method==="POST")posts++;return Response.json({commit:"c".repeat(40)});};
  await assert.rejects(verifyAndSubmit({commit,key,paths:["/"],fetcher:stale,attempts:1}),/no IndexNow submission/);
  const wrong=async(url,opts)=>{if(opts.method==="POST")posts++;return url.includes(RELEASE_PATH)?Response.json({commit}):new Response("wrong");};
  await assert.rejects(verifyAndSubmit({commit,key,paths:["/"],fetcher:wrong,attempts:1}),/no IndexNow submission/);
  assert.deepEqual(await verifyAndSubmit({commit,key,paths:[],fetcher:stale}),{status:"skipped",count:0});
  assert.equal(posts,0);
});
test("IndexNow surfaces rejected notifications instead of claiming success",async()=>{
  const fetcher=async(url)=>url.includes(RELEASE_PATH)?Response.json({commit}):url.includes(KEY_PATH)?new Response(key):new Response(null,{status:429});
  await assert.rejects(verifyAndSubmit({commit,key,paths:["/"],fetcher,attempts:1}),/HTTP 429/);
});
