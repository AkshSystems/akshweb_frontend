// Public GA4 stream identifier, not a credential. Never enable collection on previews.
import { STATIC_PATHS } from "../seo/metadata.js";
export const MEASUREMENT_ID = "G-Q29BCM5GW6";
export const CONSENT_KEY = "aksh.analytics-consent.v1";
const ORIGIN = "https://akshsystems.com";
const DISABLE = "ga-disable-" + MEASUREMENT_ID;
const DENIED = { analytics_storage:"denied", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied" };
const EVENTS = new Set(["generate_lead","contact_cta_click"]);
export function analyticsPath(path) {
  const p=(path || "/").replace(/\/+$/, "") || "/";
  if (STATIC_PATHS.includes(p)) return p;
  if (/^\/blogs\/[a-zA-Z0-9-]{1,80}$/.test(p)) return "/blogs/article";
  if (/^\/career\/[a-zA-Z0-9-]{1,80}$/.test(p)) return "/career/position";
  if (/^\/services\/catalog\/[a-zA-Z0-9-]{1,80}$/.test(p)) return "/services/catalog";
  return null;
}
export function safeReferrer(value) {
  try { const u=new URL(value); return /^https?:$/.test(u.protocol) ? u.origin+"/" : ""; }
  catch { return ""; }
}
export function loadChoice(w) {
  try {
    const saved=JSON.parse(w.localStorage.getItem(CONSENT_KEY));
    return saved && ["accepted","declined"].includes(saved.choice) && saved.expires>Date.now() ? saved.choice : null;
  } catch { return null; }
}
export function saveChoice(w,choice) {
  try { w.localStorage.setItem(CONSENT_KEY,JSON.stringify({choice,expires:Date.now()+180*86400000})); } catch { /* consent lasts only for current session */ }
}
export function createAnalytics(w) {
  const production = w.location.protocol==="https:" && ["akshsystems.com","www.akshsystems.com"].includes(w.location.hostname);
  let allowed=false, initialized=false, lastPath=null, lastRoute=null, activePath=null;
  const send=(...args)=>w.gtag(...args);
  function params(path, referrer=safeReferrer(w.document.referrer)) {
    return {page_location:ORIGIN+path,page_title:"AKSH Systems — "+(path==="/"?"Home":path),page_referrer:referrer};
  }
  function pause() {
    allowed=false; activePath=null; lastPath=null; lastRoute=null;
    if (production) w[DISABLE]=true;
  }
  function revoke() {
    pause();
    if(initialized) send("consent","update",DENIED);
    if(production) try {
      for(const part of w.document.cookie.split(";")) {
        const key=part.split("=")[0].trim();
        if(!/^_ga(?:_[A-Z0-9]+)?$/i.test(key))continue;
        for(const domain of ["","; domain=akshsystems.com","; domain=.akshsystems.com"]) w.document.cookie=key+"=; Max-Age=0; path=/; Secure; SameSite=Lax"+domain;
      }
    } catch { /* storage may be blocked by browser settings */ }
  }
  function page(choice,pathname) {
    const path=analyticsPath(pathname);
    if(!production || choice!=="accepted" || !path){ pause(); return; }
    w[DISABLE]=false; allowed=true; activePath=path;
    const previous=lastPath;
    if(!initialized) {
      w.dataLayer=w.dataLayer||[];
      w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
      send("consent","default",DENIED);
      send("consent","update",{...DENIED,analytics_storage:"granted"});
      send("js",new Date());
      send("config",MEASUREMENT_ID,{...params(path),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000});
      const script=w.document.createElement("script");
      script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+MEASUREMENT_ID;script.referrerPolicy="no-referrer";
      w.document.head.append(script);
      initialized=true;
    } else if(previous===null) {
      send("consent","update",{...DENIED,analytics_storage:"granted"});
    }
    const route=pathname.replace(/\/+$/, "") || "/";
    if(lastRoute===route)return;
    const fields=params(path,previous?ORIGIN+previous:safeReferrer(w.document.referrer));
    send("set",fields);
    send("event","page_view",fields);
    lastPath=path; lastRoute=route;
  }
  function event(name) {
    if(!allowed || !activePath || !EVENTS.has(name) || !analyticsPath(w.location.pathname))return;
    send("event",name,params(activePath));
  }
  return {page,event,revoke,pause};
}
let singleton;
export function analytics() {
  if(typeof window==="undefined")return null;
  return singleton ||= createAnalytics(window);
}
export function trackEnquiry() {
  // Analytics must never change the result of a successfully saved enquiry.
  try { analytics()?.event("generate_lead"); } catch { /* optional telemetry */ }
}
