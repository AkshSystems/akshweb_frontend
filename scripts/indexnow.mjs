import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { STATIC_PATHS, SITE } from "../src/seo/metadata.js";

export const KEY_PATH="/indexnow-key.txt";
export const RELEASE_PATH="/indexnow-release.json";
const ENDPOINT="https://api.indexnow.org/indexnow";
const SHA=/^[a-f0-9]{40}$/i;
const SERVICES=STATIC_PATHS.filter(path=>path.startsWith("/services/"));
const STATIC=new Set(STATIC_PATHS);
const ROUTES={
  HomePage:["/"],AboutPage:["/about"],ServicesPage:["/services"],ContactPage:["/contact"],
  BlogsPage:["/blogs"],CareerPage:["/career"],LegalPage:["/terms-and-conditions","/policies"],
  ServiceDetailPage:SERVICES, InternationalPage:["/international"], ProjectBriefPage:["/resources/software-project-brief"],
};
export function safeUrl(value) {
  if(typeof value!=="string")throw new Error("Invalid URL");
  const raw=value.trim();
  const url=new URL(raw,SITE);
  if(url.origin!==SITE || url.username || url.password || url.search || url.hash)throw new Error("Only canonical public https://akshsystems.com URLs are permitted");
  const path=url.pathname;
  if(!STATIC.has(path) && !/^\/(blogs|career)\/[a-zA-Z0-9-]{1,80}$/.test(path))throw new Error("Non-public or unsupported URL: "+path);
  return SITE+path;
}
export function changedPaths(files) {
  const paths=new Set();
  for (const file of files) {
    if(file=== "public/indexnow-key.txt") return [...STATIC_PATHS];
    if(/^src\/pages\/(AdminDashboardPage|NotFoundPage|BlogDetailPage|JobDetailPage)\.(jsx|js)$/.test(file))continue;
    const match=file.match(/^src\/pages\/([A-Za-z]+)\.jsx$/);
    if(match && ROUTES[match[1]]){for(const p of ROUTES[match[1]])paths.add(p);continue;}
    if(/^src\/content\/(buyerGuides|serviceDetails)\.js$/.test(file)){for(const p of SERVICES)paths.add(p);continue;}
    if(/^src\/content\/legalContent\.js$/.test(file)){paths.add("/terms-and-conditions");paths.add("/policies");continue;}
    if(/^src\/(?!analytics\/)/.test(file)||/^public\//.test(file)||["index.html","vite.config.js","vercel.json","scripts/prerender.mjs"].includes(file))return [...STATIC_PATHS];
  }
  return [...paths];
}
function uniqueUrls(paths) { return [...new Set(paths.map(safeUrl))]; }
function checkedKey(value) { const key=value.trim();if(!/^[a-f0-9]{32}$/.test(key))throw new Error("IndexNow key file must contain a 32-character hexadecimal key");return key; }
export async function verifyAndSubmit({commit,key,paths,fetcher=fetch,delay=ms=>new Promise(r=>setTimeout(r,ms)),attempts=60}){
  if(!SHA.test(commit||""))throw new Error("A full production commit SHA is required");
  key=checkedKey(key);
  const urls=uniqueUrls(paths);
  if(!urls.length)return {status:"skipped",count:0};
  if(urls.length>10000)throw new Error("Too many URLs");
  const get=(url)=>fetcher(url,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000),headers:{"Cache-Control":"no-cache"}});
  let ready=false;
  for(let i=0;i<attempts;i++){
    try {
      const release=await get(SITE+RELEASE_PATH+"?commit="+commit);
      if(release.ok && (await release.json()).commit===commit){
        const ownership=await get(SITE+KEY_PATH+"?commit="+commit);
        if(ownership.ok && (await ownership.text()).trim()===key){ready=true;break;}
      }
    }catch{/* deployment may not have propagated yet */}
    if(i+1<attempts)await delay(5000);
  }
  if(!ready) throw new Error("Production commit and ownership file not verified; no IndexNow submission made");
  const response=await fetcher(ENDPOINT,{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(20000),
    headers:{"Content-Type":"application/json; charset=utf-8"},
    body:JSON.stringify({host:new URL(SITE).hostname,key,keyLocation:SITE+KEY_PATH,urlList:urls}),
  });
  if(![200,202].includes(response.status))throw new Error("IndexNow rejected notification (HTTP "+response.status+")");
  return {status:response.status===200?"accepted":"key-validation-pending",httpStatus:response.status,count:urls.length};
}
async function main(){
  const commit=process.env.GITHUB_SHA;
  if(process.env.GITHUB_REF!=="refs/heads/main"||!SHA.test(commit||""))throw new Error("Run only against the production main branch");
  let paths;
  if(process.env.INDEXNOW_URLS?.trim())paths=process.env.INDEXNOW_URLS.split(/[\s,]+/).filter(Boolean);
  else if(process.env.GITHUB_EVENT_NAME==="workflow_dispatch")paths=[...STATIC_PATHS];
  else {
    const before=process.env.INDEXNOW_BEFORE;
    if(!SHA.test(before||"")||/^0+$/.test(before))throw new Error("Missing previous main commit; use manual dispatch to submit verified URLs");
    const files=execFileSync("git",["diff","--name-only",before,commit],{encoding:"utf8"}).split("\n").filter(Boolean);
    paths=changedPaths(files);
  }
  const key=await readFile(new URL("../public"+KEY_PATH,import.meta.url),"utf8");
  const result=await verifyAndSubmit({commit,key,paths});
  console.log("IndexNow:",JSON.stringify(result));
  if(result.status==="key-validation-pending")console.log("Search engine received the request; key validation is pending. Check Bing Webmaster Tools.");
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1});
