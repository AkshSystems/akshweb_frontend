import { Router } from "express";
import { supabase } from "../db/supabase.js";

const origin = "https://akshsystems.com";
const safeId = /^[a-zA-Z0-9-]{1,80}$/;
const escapeXml = s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
function lastModified(row) {
  const value=row.updated_at||row.created_at;
  if(!value)return "";
  const date=new Date(value);
  return Number.isNaN(date.getTime())?"":`<lastmod>${date.toISOString()}</lastmod>`;
}
export function contentSitemap(blogs,jobs) {
  const urls=[...blogs.map(x=>[x,"/blogs/"]),...jobs.map(x=>[x,"/career/"])]
    .filter(([row])=>safeId.test(row.id||""))
    .map(([row,path])=>`<url><loc>${escapeXml(origin+path+row.id)}</loc>${lastModified(row)}</url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}
async function rows(table,flag) {
  const pageSize=500,maxPages=20,items=[];
  for(let i=0;i<maxPages;i++){
    const {data,error}=await supabase.from(table).select("id,created_at,updated_at").eq(flag,true).order("id").range(i*pageSize,(i+1)*pageSize-1).abortSignal(AbortSignal.timeout(8_000));
    if(error)throw error;
    items.push(...(data||[]));
    if(!data || data.length<pageSize)return items;
  }
  return items;
}
export async function sendContentSitemap(_req,res) {
  try {
    const [blogs,jobs]=await Promise.all([rows("blogs","published"),rows("jobs","is_open")]);
    res.set("Cache-Control","public, max-age=300, s-maxage=300, stale-while-revalidate=3600");
    return res.type("application/xml").send(contentSitemap(blogs,jobs));
  } catch {
    res.set("Cache-Control","no-store");
    return res.status(503).type("text/plain").send("Content sitemap temporarily unavailable.");
  }
}
export const seoRoutes=Router();
seoRoutes.get("/sitemap.xml",sendContentSitemap);
