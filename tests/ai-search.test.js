import test from "node:test";
import assert from "node:assert/strict";
import { capabilities } from "../src/content/capabilities.js";
import { buyerGuides } from "../src/content/buyerGuides.js";
import { staticMeta, SITE } from "../src/seo/metadata.js";

test("all six capabilities have distinct decision guides, preparation checklist and visible-content-aligned relationships",()=>{
  assert.deepEqual(Object.keys(buyerGuides).sort(),capabilities.map(x=>x.slug).sort());
  assert.equal(new Set(Object.values(buyerGuides).map(x=>x.title)).size,6);
  for(const c of capabilities){
    const guide=buyerGuides[c.slug];assert.ok(guide.answer.length>120);assert.equal(guide.decisions.length,2);assert.equal(guide.prepare.length,3);
    const graph=staticMeta("/services/"+c.slug).schema["@graph"];
    const page=graph.find(x=>x["@type"]==="WebPage"),service=graph.find(x=>x["@type"]==="Service");
    assert.equal(page.mainEntity["@id"],service["@id"]);
    assert.equal(service.provider["@id"],SITE+"/#organization");
  }
  const graph=staticMeta("/services").schema["@graph"];
  const list=graph.find(x=>x["@type"]==="ItemList");
  assert.equal(list.itemListElement.length,6);
  assert.deepEqual(list.itemListElement.map(x=>x.url),capabilities.map(c=>SITE+"/services/"+c.slug));
  assert.equal(graph.find(x=>x["@type"]==="CollectionPage").mainEntity["@id"],list["@id"]);
});

import { serviceDetails } from "../src/content/serviceDetails.js";
test("buyer-intent FAQs remain differentiated and provide substantive answers",()=>{
  const all=Object.values(serviceDetails).flatMap(x=>x.faqs);
  assert.equal(new Set(all.map(x=>x.question)).size,all.length);
  for(const c of capabilities){
    assert.ok(serviceDetails[c.slug].faqs.length>=4,c.slug);
    assert.ok(serviceDetails[c.slug].faqs.every(x=>x.answer.length>90),c.slug);
  }
  assert.match(staticMeta("/services/software-engineering").title,/Custom Software Development Company in India/);
  assert.match(staticMeta("/services/web-development").title,/Web Development Company in India/);
});
