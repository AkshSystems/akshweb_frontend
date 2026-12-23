import test from "node:test";
import assert from "node:assert/strict";
import {capabilities,serviceHref,enquiryHref,steps} from "../src/content/capabilities.js";
import {isPublished,isActive,isOpen} from "../src/components/premium/usePublicData.js";

test("all capability links are unique semantic routes",()=>{
  assert.equal(capabilities.length,6);
  assert.equal(new Set(capabilities.map(c=>c.slug)).size,capabilities.length);
  for(const capability of capabilities){
    assert.match(serviceHref(capability.slug),/^\/services\/[a-z-]+$/);
    assert.ok(capability.title&&capability.description&&capability.deliverables.length>0);
    const subject="Enquiry: "+capability.title;
    assert.equal(new URL(enquiryHref(subject),"https://example.com").searchParams.get("subject"),subject);
  }
  assert.equal(steps.length,4);
});
test("public lists respect publication, active and open flags",()=>{
  assert.equal(isPublished({published:true}),true);
  assert.equal(isPublished({published:false}),false);
  assert.equal(isPublished({}),false);
  assert.equal(isActive({is_active:false}),false);
  assert.equal(isActive({isActive:false}),false);
  assert.equal(isOpen({is_open:true}),true);
  assert.equal(isOpen({is_open:false,isOpen:true}),false);
  assert.equal(isOpen({isOpen:true}),true);
  assert.equal(isOpen({}),false);
});
