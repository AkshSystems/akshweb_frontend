import { useEffect,useRef,useState } from "react";
const siteKey=import.meta.env.VITE_TURNSTILE_SITE_KEY||"";
let scriptPromise;
function loadScript(){
  if(window.turnstile)return Promise.resolve(window.turnstile);
  if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async=true;script.onload=()=>window.turnstile?resolve(window.turnstile):reject(new Error("Verification unavailable"));
    script.onerror=()=>{script.remove();reject(new Error("Verification unavailable"));};
    document.head.appendChild(script);
  }).catch(error=>{scriptPromise=undefined;throw error;});
  return scriptPromise;
}
export function useBotChallenge(){
  const [token,setToken]=useState(""),[attempt,setAttempt]=useState(0);
  return {token,setToken,attempt,reset:()=>{setToken("");setAttempt(v=>v+1);},ready:!siteKey||Boolean(token)};
}
export function Turnstile({challenge,action}){
  const host=useRef(null),[failed,setFailed]=useState(false);
  useEffect(()=>{
    if(!siteKey)return;
    let current=true,widget;
    setFailed(false);
    loadScript().then(api=>{
      if(!current||!host.current)return;
      widget=api.render(host.current,{sitekey:siteKey,action,size:"flexible",callback:token=>{if(current)challenge.setToken(token);},"expired-callback":()=>{if(current)challenge.setToken("");},"error-callback":()=>{if(current){challenge.setToken("");setFailed(true);}}});
    }).catch(()=>{if(current)setFailed(true);});
    return ()=>{current=false;if(widget!==undefined)window.turnstile?.remove(widget);};
  },[action,challenge.attempt,challenge.setToken]);
  if(!siteKey)return null;
  return <div><div ref={host}/>{failed&&<p role="alert">Security verification failed. <button type="button" onClick={challenge.reset}>Try again</button> or contact us by email.</p>}</div>;
}
