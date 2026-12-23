import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {markets,projectBrief} from "../src/content/international.js";
import {STATIC_PATHS,staticMeta,SITE} from "../src/seo/metadata.js";
import {safeUrl,changedPaths} from "../scripts/indexnow.mjs";

test("international and resource routes are canonical, indexable and covered by IndexNow",()=>{
  for(const route of ["/international","/resources/software-project-brief"]){
    assert.ok(STATIC_PATHS.includes(route));
    assert.equal(staticMeta(route).canonical,SITE+route);
    assert.match(staticMeta(route).robots,/^index/);
    assert.equal(safeUrl(route),SITE+route);
  }
  assert.deepEqual(changedPaths(["src/pages/InternationalPage.jsx"]),["/international"]);
  assert.deepEqual(changedPaths(["src/pages/ProjectBriefPage.jsx"]),["/resources/software-project-brief"]);
});
test("market content has six distinct scopes, and service schema names match",()=>{
  assert.equal(markets.length,6);
  assert.equal(new Set(markets.map(m=>m.considerations)).size,6);
  const service=staticMeta("/services/software-engineering").schema["@graph"].find(x=>x["@type"]==="Service");
  assert.deepEqual(service.areaServed.map(m=>m.name),markets.map(m=>m.name));
});
test("editable template contains every checklist prompt",()=>{
  const brief=readFileSync(new URL("../public/software-project-brief.txt",import.meta.url),"utf8");
  for(const group of projectBrief)for(const prompt of group.prompts)assert.ok(brief.includes(prompt),prompt);
});
