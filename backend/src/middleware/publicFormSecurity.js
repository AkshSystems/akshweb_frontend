import { config, isDeployed } from "../config.js";
import { takeLimit } from "../utils/securityStore.js";
export function formLimit(scope,perRecipient,total){
  return async(req,res,next)=>{
    if(!await takeLimit(scope+"-global","all",total)||!await takeLimit(scope+"-recipient",req.body.email,perRecipient)){
      res.set("Retry-After","600");return res.status(429).json({error:"Too many submissions. Please wait and try again."});
    }
    next();
  };
}
export async function validateTurnstile({secret,token,hosts,action,required=false,fetcher=fetch}){
  if(!secret)return !required;
  if(typeof token!=="string"||!token||token.length>2048)return false;
  const response=await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify",{
    method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8000),
  });
  if(!response.ok)throw new Error("Bot verification temporarily unavailable");
  const result=await response.json();
  return result.success===true&&hosts.includes(result.hostname)&&result.action===action;
}
export const botCheck=action=>async(req,res,next)=>{
  const required=isDeployed();
  if(required && !config.security.turnstileSecret) return res.status(503).json({error:"Form security verification is temporarily unavailable. Please try again later."});
  if(!await validateTurnstile({secret:config.security.turnstileSecret,token:req.body.turnstileToken,hosts:config.security.turnstileHosts,action,required})){
    return res.status(422).json({error:"Please complete the security verification and try again."});
  }
  next();
};
