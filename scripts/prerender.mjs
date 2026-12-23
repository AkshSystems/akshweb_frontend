import { renderPath } from "../dist-ssr/render.js";
import { readFile,writeFile,mkdir } from "node:fs/promises";
import { resolve,dirname } from "node:path";
import { STATIC_PATHS,SITE,staticMeta,excluded,pendingMeta } from "../src/seo/metadata.js";
const esc = v=>String(v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const tag=(attr,key,value)=>value==null?"":`<meta ${attr}="${key}" content="${esc(value)}"/>`;
function head(data) {
  const m=(key,v)=>tag("name",key,v), p=(key,v)=>tag("property",key,v);
  return [
    `<title>${esc(data.title)}</title>`,m("description",data.description),m("robots",data.robots),
    data.canonical?`<link rel="canonical" href="${esc(data.canonical)}"/>`:"",
    p("og:type",data.type),p("og:title",data.title),p("og:description",data.description),p("og:url",data.canonical),p("og:image",data.image),p("og:site_name","AKSH Systems"),
    m("twitter:card","summary_large_image"),m("twitter:title",data.title),m("twitter:description",data.description),m("twitter:image",data.image),
    data.schema?`<script id="aksh-schema" type="application/ld+json">${JSON.stringify(data.schema).replace(/</g,"\\u003c")}</script>`:"",
  ].join("\n    ");
}
const dist=resolve("dist");
const template=await readFile(resolve(dist,"index.html"),"utf8");
{
  function html(data,body="",path="") {
    return template.replace("<!-- SEO_HEAD -->",()=>head(data)).replace('<div id="root"></div>',()=>`<div id="root"${body?' data-prerendered="'+esc(path)+'"':""}>${body}</div>`);
  }
  async function write(name,value){const path=resolve(dist,name);await mkdir(dirname(path),{recursive:true});await writeFile(path,value);}
  // The generic SPA shell has no homepage canonical or noindex metadata; dynamic routes set their own.
  await write("app-shell.html",html(pendingMeta("/")));
  await write("admin.html",html(excluded("Admin access")));
  for(const path of STATIC_PATHS){
    const filename=path==="/"?"index.html":path.slice(1)+".html";
    await write(filename,html(staticMeta(path),renderPath(path),path));
  }
  await write("404.html",html(excluded(),renderPath("/__not_found"),"/__not_found"));
  await write("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${STATIC_PATHS.map(p=>`  <url><loc>${esc(SITE+p)}</loc></url>`).join("\n")}\n</urlset>\n`);
  console.log(`Prerendered ${STATIC_PATHS.length} public pages, admin and 404 shells, and sitemap.xml`);
}
