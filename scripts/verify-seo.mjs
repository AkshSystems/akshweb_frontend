import { readFileSync,existsSync } from "node:fs";
import assert from "node:assert/strict";
import { STATIC_PATHS,SITE,staticMeta } from "../src/seo/metadata.js";
import { editorialArticles, editorialPath } from "../src/content/editorialArticles.js";
const read=p=>readFileSync("dist/"+p,"utf8");
const sitemap=read("sitemap.xml");
// Check the exact site-name preference and the real favicon in crawlable HTML.
const home=read("index.html");
const homeSchema=JSON.parse(home.match(/<script id="aksh-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const websites=homeSchema["@graph"].filter(node=>node["@type"]==="WebSite");
assert.equal(websites.length,1,"one homepage WebSite entity");
assert.equal(websites[0].name,"Aksh Systems");
assert.equal(websites[0].url,SITE+"/");
assert.ok(home.includes('property="og:site_name" content="Aksh Systems"'));
assert.ok(home.includes('rel="icon" type="image/png" sizes="96x96" href="/aksh-favicon.png"'));
const favicon=readFileSync("dist/aksh-favicon.png");
assert.equal(favicon.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
assert.equal(favicon.readUInt32BE(16),96);
assert.equal(favicon.readUInt32BE(20),96);
for(const path of STATIC_PATHS){
  const html=read(path==="/"?"index.html":path.slice(1)+".html");
  assert.ok(html.includes('<link rel="canonical" href="'+SITE+path+'"/>'),path+" canonical");
  assert.ok(html.includes('data-prerendered="'+path+'"'),path+" SSR");
  assert.match(html,/<h1[ >]/,path+" h1");
  assert.match(html,/<script id="aksh-schema" type="application\/ld\+json">/,path+" schema");
  assert.ok(sitemap.includes("<loc>"+SITE+path+"</loc>"),path+" sitemap");
  assert.ok(html.includes('name="description"'),path+" description");
  assert.ok(html.includes('property="og:image"'),path+" social image");
  assert.ok(html.includes("index, follow"),path+" indexable");
  // Verify build-emitted assets used by metadata and prerendered content exist.
  for(const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))assert.ok(existsSync("dist"+m[1]),"Missing "+m[1]);
  assert.ok(staticMeta(path).title.length>10);
  if(path.startsWith("/services/")) { assert.match(html,/id="svc-buyer-guide"/,path+" buyer guide"); assert.match(html,/What to prepare before a consultation/,path+" useful content"); }
  if(path==="/about") assert.match(html,/id="company-information"/);
}
const adminShell=readFileSync("dist-ssr/admin-shell.html","utf8");
assert.match(adminShell,/noindex/);
assert.match(adminShell,/<!-- ADMIN_NONCE -->/);
assert.ok(!existsSync("dist/admin.html"),"admin must not be served from static assets");
assert.match(read("404.html"),/noindex/);
assert.doesNotMatch(read("app-shell.html"),/rel="canonical"|name="robots"/);
assert.doesNotMatch(sitemap,/\/admin|\/app-shell|\/404/);
assert.match(read("robots.txt"),/Sitemap: https:\/\/akshsystems.com\/sitemap.xml/);
assert.match(read("robots.txt"),/User-agent: OAI-SearchBot\s+User-agent: PerplexityBot\s+Allow: \/\s+Disallow: \/api\//);
const llms=read("llms.txt");
assert.match(llms,/^# AKSH Systems\n\n> /);
const llmsUrls=[...llms.matchAll(/^\- \[[^\]\n]+\]\((https:\/\/[^\s)]+)\): .+$/gm)].map(m=>m[1]);
assert.equal(llmsUrls.length,new Set(llmsUrls).size,"llms.txt duplicate links");
const llmsAllowed=new Set([...STATIC_PATHS.map(p=>SITE+p),SITE+"/sitemap.xml",SITE+"/sitemap-content.xml"]);
for(const url of llmsUrls) assert.ok(llmsAllowed.has(url),"llms.txt must link only to approved public URLs: "+url);
for(const path of STATIC_PATHS.filter(p=>p.startsWith("/services/")||p.startsWith("/blogs/guides/")||p==="/"||p==="/contact"||p==="/about")) assert.ok(llmsUrls.includes(SITE+path),"Missing llms.txt link: "+path);
for(const path of ["/sitemap.xml","/sitemap-content.xml"]) assert.ok(llmsUrls.includes(SITE+path),"Missing llms.txt sitemap: "+path);
assert.ok(existsSync("dist/seo-cover.webp")&&existsSync("dist/aksh-logo.png"));
assert.match(read("indexnow-key.txt").trim(),/^[a-f0-9]{32}$/);
const release=JSON.parse(read("indexnow-release.json"));
assert.ok(release.commit===null||/^[a-f0-9]{40}$/i.test(release.commit));
assert.match(read("international.html"),/Software and web development for international businesses/);
assert.match(read("resources/software-project-brief.html"),/Download editable template/);
assert.match(read("software-project-brief.txt"),/Business goals/i);
assert.match(read("resources/software-project-brief.html"),/id="in-house-example"/);
assert.match(read("resources/software-project-brief.html"),/not a client case study/);
assert.match(read("services/software-engineering.html"),/What should I compare when choosing a custom software development company in India/);
assert.match(read("services/web-development.html"),/What should a corporate website development proposal include/);
assert.match(read("services.html"),/href="\/international"/);
assert.match(read("blogs.html"),/href="\/resources\/software-project-brief"/);
for(const article of editorialArticles){
  const path=editorialPath(article.slug);
  const html=read(path.slice(1)+".html");
  assert.match(html,/"@type":"BlogPosting"/);
  assert.ok(read("blogs.html").includes(`href="${path}"`),path+" listing link");
  for(const section of article.sections) assert.ok(html.includes(section.heading.replace(/&/g,"&amp;")),path+" full article content");
  for(const link of article.links) assert.ok(html.includes(`href="${link.path}"`),path+" related link");
}
console.log(`SEO build verified — ${STATIC_PATHS.length} HTML pages, canonical URLs, structured data, assets and sitemaps`);
