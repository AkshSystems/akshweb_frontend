import { markets } from "../content/international.js";
import { capabilities } from "../content/capabilities.js";
import { blogShortDescription } from "../utils/blogExcerpt.js";
import { editorialArticles, editorialPath } from "../content/editorialArticles.js";

export const SITE = "https://akshsystems.com";
export const BRAND = "AKSH Systems";
// Google search-result site name; page titles and legal branding stay unchanged.
export const SEARCH_SITE_NAME = "Aksh Systems";
export const LEGAL_NAME = "AKSH Systems Private Limited";
const SOCIAL_IMAGE = SITE + "/seo-cover.webp";
const organization = {
  "@type": "Organization", "@id": SITE + "/#organization",
  name: BRAND, legalName: LEGAL_NAME, url: SITE + "/",
  description: "IT services company offering custom software, web and mobile development, cloud consulting, cybersecurity and AI automation.",
  knowsAbout: capabilities.map(c=>c.title),
  logo: { "@type": "ImageObject", url: SITE + "/aksh-logo.png" },
  email: "contact@akshsystems.com", telephone: "+919128461910",
  sameAs: ["https://www.linkedin.com/company/akshsystems/", "https://www.instagram.com/akshsystems/"],
  address: { "@type": "PostalAddress", addressLocality: "Gopalganj", addressRegion: "Bihar", postalCode: "841428", addressCountry: "IN" },
};
const website = { "@type": "WebSite", "@id": SITE + "/#website", name: SEARCH_SITE_NAME, alternateName: BRAND, url: SITE + "/", publisher: { "@id": organization["@id"] }, inLanguage: "en" };
const serviceMeta = {
  "software-engineering": ["Custom Software Development Company in India", "India-based custom software development for business applications, portals, MVPs, legacy modernization and API integrations. Discuss your requirements."],
  "web-development": ["Web Development Company in India", "Professional corporate website design, e-commerce development and responsive web applications for businesses in India and internationally."],
  "mobile-app-development": ["Android & iOS Mobile App Development Services", "Build intuitive mobile applications for customers and teams, with cross-platform engineering, backend integration, testing and release support."],
  "cloud-services": ["Cloud Consulting, Migration & DevOps Services", "Plan cloud migration, infrastructure automation, CI/CD, monitoring and scalable architecture with AKSH Systems' cloud engineering services."],
  "cybersecurity": ["Cybersecurity Consulting & Application Security", "Improve application and infrastructure security through risk assessment, secure development, access hardening and practical remediation planning."],
  "ai-automation": ["AI Integration & Business Process Automation", "Explore AI-enabled workflows, business process automation, application integrations, monitoring and human oversight with AKSH Systems."],
};
const pages = {
  "/": ["Software Development & IT Consulting in India", "India-based AKSH Systems offers custom software, web and mobile app development, cloud consulting, cybersecurity and AI automation for businesses.", "Home", "WebPage"],
  "/about": ["About Us | IT Consulting & Engineering", "Meet AKSH Systems Private Limited, an independent technology services company focused on dependable software engineering, security and client collaboration.", "About us", "AboutPage"],
  "/services": ["IT Services & Digital Engineering Solutions", "Explore AKSH Systems' software engineering, web development, mobile apps, cloud services, cybersecurity and AI automation capabilities.", "Services", "CollectionPage"],
  "/international": ["Remote Software & Web Development Partner in India", "Plan a remote technology engagement with India-based AKSH Systems. Explore delivery considerations for India, US, UK, UAE, Canada and Australia.", "International engagements", "WebPage"],
  "/resources/software-project-brief": ["Software Project Brief Template & Checklist", "Free software project brief checklist and editable template for scoping features, integrations, security, acceptance criteria, budget and delivery.", "Software project brief", "WebPage"],
  "/blogs": ["Technology Insights & Engineering Articles", "Explore articles on software engineering, technology architecture, cybersecurity, cloud infrastructure and building useful digital products.", "Insights", "CollectionPage"],
  "/career": ["Careers & Engineering Opportunities", "Explore open roles at AKSH Systems and learn about our approach to thoughtful engineering, collaboration and professional growth.", "Careers", "CollectionPage"],
  "/contact": ["Contact Our IT Consulting Team", "Contact AKSH Systems to discuss software, website, mobile app, cloud, security or automation requirements. Based in Gopalganj, Bihar, India.", "Contact", "ContactPage"],
  "/terms-and-conditions": ["Terms & Conditions", "Read the terms and conditions governing the AKSH Systems website, enquiries and service engagements.", "Terms & Conditions", "WebPage"],
  "/policies": ["Privacy & Company Policies", "Read AKSH Systems' privacy, data handling and company policies, including information about enquiries and job applications.", "Policies", "WebPage"],
};
for (const item of capabilities) {
  const [title, description] = serviceMeta[item.slug];
  pages["/services/" + item.slug] = [title, description, item.title, "WebPage"];
}
for (const article of editorialArticles) pages[editorialPath(article.slug)]=[article.title,article.excerpt,article.title,"WebPage"];
export const STATIC_PATHS = Object.freeze(Object.keys(pages));
export const dynamicRoute = path => /^\/(blogs|career)\/[^/]+$/.test(path) || /^\/services\/catalog\/[^/]+$/.test(path);
export function normalizePath(path) { return (path || "/").replace(/\/+$/, "") || "/"; }
function breadcrumb(path, name) {
  if (path === "/") return null;
  const parent = path.startsWith("/services/") ? ["/services", "Services"] : path.startsWith("/blogs/") ? ["/blogs", "Insights"] : path.startsWith("/career/") ? ["/career", "Careers"] : null;
  return { "@type":"BreadcrumbList", itemListElement: [["/","Home"], ...(parent ? [parent] : []), [path,name]].map(([p,n],i)=>({"@type":"ListItem",position:i+1,name:n,item:SITE+p})) };
}
function make(path, title, description, name, type = "WebPage", extra = [], image = SOCIAL_IMAGE) {
  const canonical=SITE+path;
  const graph = [
    organization, website,
    { "@type":type, "@id":canonical+"#page", url:canonical, name:title, description, isPartOf:{"@id":website["@id"]}, inLanguage:"en", about:{"@id":organization["@id"]}, ...(extra.length && ["Service","BlogPosting"].includes(extra[0]["@type"])?{mainEntity:{"@id":extra[0]["@id"]}}:{}), ...(path==="/services"?{mainEntity:{"@id":canonical+"#capabilities"}}:{}) },
    breadcrumb(path,name), ...extra,
  ].filter(Boolean);
  return { title:title+" | "+BRAND, description, canonical, robots:"index, follow, max-image-preview:large", image, type:extra.some(x=>x["@type"]==="BlogPosting")?"article":"website", schema:{"@context":"https://schema.org","@graph":graph} };
}
export function excluded(title="Page not found") {
  return { title:title+" | "+BRAND, description:"AKSH Systems Private Limited — technology consulting and engineering.", robots:"noindex, follow", canonical:null, schema:null, image:SOCIAL_IMAGE,type:"website" };
}
export function staticMeta(path) {
  path=normalizePath(path);
  const row=pages[path];
  if (!row) return excluded(path==="/admin"?"Admin access":"Page not found");
  const [title,desc,name,type]=row;
  const item=capabilities.find(c=>path==="/services/"+c.slug);
  const extra=item?[{"@type":"Service","@id":SITE+path+"#service",name:item.title,serviceType:item.title,description:item.description,url:SITE+path,provider:{"@id":organization["@id"]},areaServed:markets.map(({name})=>({"@type":"Country",name}))}]:[];
  if(path==="/services") extra.push({"@type":"ItemList","@id":SITE+path+"#capabilities",name:"AKSH Systems services",itemListElement:capabilities.map((c,i)=>({"@type":"ListItem",position:i+1,name:c.title,url:SITE+"/services/"+c.slug}))});
  const article=editorialArticles.find(a=>editorialPath(a.slug)===path);
  if(article) extra.push({"@type":"BlogPosting","@id":SITE+path+"#article",headline:article.title,description:article.excerpt,articleSection:article.category,inLanguage:"en",dateCreated:article.dateCreated,image:[SOCIAL_IMAGE],mainEntityOfPage:{"@id":SITE+path+"#page"},author:{"@id":organization["@id"]},publisher:{"@id":organization["@id"]}});
  if(path==="/blogs") extra.push({"@type":"ItemList","@id":SITE+path+"#editorial-guides",name:"AKSH Systems technical guides",itemListElement:editorialArticles.map((a,i)=>({"@type":"ListItem",position:i+1,name:a.title,url:SITE+editorialPath(a.slug)}))});
  return make(path,title,desc,name,type,extra);
}
export function pendingMeta(path) {
  return { title:(path.startsWith("/blogs/")?"Insights":path.startsWith("/career/")?"Careers":"Service details")+" | "+BRAND, description:"Explore information from AKSH Systems.", canonical:null, robots:null, schema:null,image:SOCIAL_IMAGE,type:"website" };
}
function validImage(value) {
  try { const url=new URL(value);return url.protocol==="https:"?url.href:SOCIAL_IMAGE; } catch {return SOCIAL_IMAGE;}
}
function dateISO(value) { if(!value)return undefined;const d=new Date(value);return Number.isNaN(d.getTime())?undefined:d.toISOString(); }
function summary(value,fallback) { return typeof value==="string"&&value.trim()?value.replace(/\s+/g," ").trim().slice(0,160):fallback; }
export function articleMeta(path,post) {
  if (!post || post.published!==true || !post.title) return excluded("Article unavailable");
  const description=summary(blogShortDescription(post),"Read technology insights from AKSH Systems.");
  const image=validImage(post.cover_image_url||post.coverImageUrl);
  const published=dateISO(post.created_at||post.createdAt), modified=dateISO(post.updated_at||post.updatedAt);
  const schema={"@type":"BlogPosting","@id":SITE+path+"#article",headline:post.title,description,image:[image],mainEntityOfPage:{"@id":SITE+path+"#page"},publisher:{"@id":organization["@id"]},...(published?{datePublished:published}:{}),...(modified?{dateModified:modified}:{})};
  if (post.author) schema.author={"@type": /^(aksh systems|aksh systems private limited)$/i.test(post.author.trim())?"Organization":"Person",name:post.author};
  return make(path,post.title,description,post.title,"WebPage",[schema],image);
}
export function jobMeta(path,job) {
  if (!job || !(job.is_open??job.isOpen) || !job.title) return excluded(job?.title||"Position unavailable");
  return make(path,job.title+" — Careers",summary(job.short_description||job.shortDescription||job.description,"Explore this open opportunity at AKSH Systems."),job.title);
}
