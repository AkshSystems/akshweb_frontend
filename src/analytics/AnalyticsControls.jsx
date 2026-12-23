import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { analytics, analyticsPath, loadChoice, saveChoice } from "./analytics.js";
import "./analytics.css";

export function AnalyticsControls() {
  const {pathname}=useLocation();
  const [ready,setReady]=useState(false);
  const [choice,setChoice]=useState(null);
  const [settings,setSettings]=useState(false);
  useEffect(()=>{
    setChoice(loadChoice(window));setReady(true);
    const open=()=>setSettings(true);
    const sync=()=>{const next=loadChoice(window);setChoice(next);if(next!=="accepted")analytics()?.revoke();};
    window.addEventListener("aksh:analytics-preferences",open);
    window.addEventListener("storage",sync);
    return ()=>{window.removeEventListener("aksh:analytics-preferences",open);window.removeEventListener("storage",sync);};
  },[]);
  useEffect(()=>{
    if(!ready)return;
    try { analytics()?.page(choice,pathname); } catch { /* optional telemetry */ }
  },[ready,choice,pathname]);
  useEffect(()=>{
    const click=(e)=>{
      try{
        const anchor=e.target.closest?.("a[href]");
        if(anchor && new URL(anchor.href).origin===window.location.origin && new URL(anchor.href).pathname==="/contact") analytics()?.event("contact_cta_click");
      }catch{/* optional telemetry */}
    };
    document.addEventListener("click",click,true);
    return ()=>document.removeEventListener("click",click,true);
  },[]);
  function choose(next) {
    saveChoice(window,next);
    if(next==="declined")analytics()?.revoke();
    setChoice(next);setSettings(false);
  }
  if(!ready || !analyticsPath(pathname) || (!settings && choice!==null))return null;
  return <aside className="aksh-analytics-notice" aria-label="Analytics preferences">
    <div><strong>Website analytics</strong><p>Help us improve our website with optional analytics cookies. You can accept or decline and change your choice later. <Link to="/policies#cookies-storage">Privacy and cookies</Link>.</p></div>
    <div className="aksh-analytics-actions">
      <button type="button" onClick={()=>choose("declined")}>Decline analytics</button>
      <button type="button" onClick={()=>choose("accepted")}>Accept analytics</button>
      {settings && choice!==null && <button type="button" onClick={()=>setSettings(false)}>Close</button>}
    </div>
  </aside>;
}
