import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { dynamicRoute, normalizePath, staticMeta, SEARCH_SITE_NAME } from "./metadata.js";

export function SeoHead({ data }) {
  useEffect(() => {
    document.title = data.title;
    function meta(attr,key,value) {
      const selector = `meta[${attr}="${key}"]`;
      let el=document.head.querySelector(selector);
      if (value==null) {el?.remove();return;}
      if (!el) {el=document.createElement("meta");el.setAttribute(attr,key);document.head.append(el);}
      el.setAttribute("content",value);
    }
    meta("name","description",data.description);
    meta("name","robots",data.robots);
    meta("property","og:title",data.title);
    meta("property","og:description",data.description);
    meta("property","og:type",data.type);
    meta("property","og:url",data.canonical);
    meta("property","og:image",data.image);
    meta("property","og:site_name",SEARCH_SITE_NAME);
    meta("name","twitter:card","summary_large_image");
    meta("name","twitter:title",data.title);
    meta("name","twitter:description",data.description);
    meta("name","twitter:image",data.image);
    let canonical=document.head.querySelector('link[rel="canonical"]');
    if (!data.canonical) canonical?.remove();
    else {
      if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.append(canonical);}
      canonical.href=data.canonical;
    }
    let schema=document.getElementById("aksh-schema");
    if(!data.schema) schema?.remove();
    else {
      if(!schema){schema=document.createElement("script");schema.type="application/ld+json";schema.id="aksh-schema";document.head.append(schema);}
      schema.textContent=JSON.stringify(data.schema);
    }
  },[data]);
  return null;
}
export function RouteSeo() {
  const {pathname}=useLocation();
  const path=normalizePath(pathname);
  if(dynamicRoute(path))return null;
  return <SeoHead data={staticMeta(path)}/>;
}
