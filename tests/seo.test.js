import test from "node:test";
import assert from "node:assert/strict";
import { STATIC_PATHS, SITE, staticMeta, articleMeta, jobMeta, pendingMeta, normalizePath } from "../src/seo/metadata.js";
import { editorialArticles, editorialPath } from "../src/content/editorialArticles.js";
import { capabilities } from "../src/content/capabilities.js";

test("all public pages have unique titles, descriptions, canonicals and structured data",()=>{
  assert.equal(STATIC_PATHS.length,16+editorialArticles.length);
  const titles=new Set(), descriptions=new Set();
  for(const path of STATIC_PATHS){
    const m=staticMeta(path);
    assert.equal(m.canonical,SITE+path);
    assert.match(m.robots,/^index/);
    assert.ok(m.description.length>45&&m.description.length<=160,path);
    assert.ok(m.title.length>10);
    assert.ok(!titles.has(m.title)&&!descriptions.has(m.description),path);
    titles.add(m.title);descriptions.add(m.description);
    assert.equal(m.schema["@context"],"https://schema.org");
    assert.ok(m.schema["@graph"].some(x=>x["@type"]==="Organization"));
    assert.ok(m.schema["@graph"].some(x=>x["@id"]===m.canonical+"#page"));
  }
  for(const c of capabilities){
    const m=staticMeta("/services/"+c.slug);
    assert.ok(m.schema["@graph"].some(x=>x["@type"]==="Service"));
    assert.ok(m.schema["@graph"].some(x=>x["@type"]==="BreadcrumbList"));
  }
  assert.equal(normalizePath("/services/"),"/services");
});

test("private, missing and unpublished content is not indexed; dynamic pages never inherit the home canonical",()=>{
  for(const p of ["/admin","/missing","/services/unknown","/app-shell"]){
    const m=staticMeta(p);assert.match(m.robots,/noindex/);assert.equal(m.canonical,null);
  }
  assert.equal(pendingMeta("/blogs/id").robots,null);
  assert.equal(pendingMeta("/blogs/id").canonical,null);
  assert.match(articleMeta("/blogs/id",{title:"Draft",published:false}).robots,/noindex/);
  const article=articleMeta("/blogs/id",{title:"Software insights",published:true,content:"Real content",author:"AKSH Systems",created_at:"2026-01-01T00:00:00Z"});
  assert.equal(article.canonical,SITE+"/blogs/id");
  assert.equal(article.type,"article");
  assert.ok(article.schema["@graph"].some(x=>x["@type"]==="BlogPosting"&&x.datePublished&&x.author["@type"]==="Organization"));
  assert.match(jobMeta("/career/id",{title:"Closed role",is_open:false}).robots,/noindex/);
  assert.equal(jobMeta("/career/id",{title:"Engineer",is_open:true,description:"Join our software team."}).canonical,SITE+"/career/id");
});

 test("editorial guides have crawlable URLs, matching article schema and valid internal references",()=>{
  assert.equal(editorialArticles.length,4);
  for(const a of editorialArticles){
    const path=editorialPath(a.slug),m=staticMeta(path);
    assert.ok(STATIC_PATHS.includes(path));
    assert.equal(m.type,"article");
    const article=m.schema["@graph"].find(x=>x["@type"]==="BlogPosting");
    assert.equal(article.headline,a.title);
    assert.equal(article.author["@id"],SITE+"/#organization");
    assert.equal(article.dateCreated,a.dateCreated);
    assert.ok(a.sections.length>=4 && a.sources.length>=1);
    for(const {path:link} of a.links)assert.ok(STATIC_PATHS.includes(link),link);
  }
  assert.match(staticMeta("/blogs/guides/missing").robots,/noindex/);
});
