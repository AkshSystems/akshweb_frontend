import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Chip, LinearProgress, Paper, Typography } from "@mui/material";
import { Refresh, Storage, Security, MailOutline, Speed, VerifiedUser, Launch } from "@mui/icons-material";
import { api } from "../../services/api.js";

const eventLabels = {
  login_failed:"Failed sign-in", login_throttled:"Sign-in rate limited", mfa_setup_required:"MFA setup unavailable",
  mfa_failed:"MFA verification failed", login_success:"Successful sign-in", logout:"Sign-out", admin_write_attempt:"Admin write attempted",
};
const links = [
  ["GitHub Actions","https://github.com/AkshSystems/akshweb_frontend/actions"],
  ["Vercel deployments","https://vercel.com/aksh-systems-projects/akshweb_client/deployments"],
  ["Supabase","https://supabase.com/dashboard"],
  ["Brevo delivery logs","https://app.brevo.com/"],
];
const label = value => value == null ? "Unavailable" : String(value);
const formatDate = value => value ? new Date(value).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}) + " IST" : "Not checked";
function Metric({title,value,detail,icon,color="default"}) {
  return <Paper variant="outlined" sx={{p:2.25,minWidth:0,boxShadow:"0 2px 8px #171c2408",bgcolor:"#ffffff"}}>
    <Box sx={{display:"flex",alignItems:"center",gap:1.25,mb:2,color:"#d31920"}}><Box sx={{width:40,height:40,display:"grid",placeItems:"center",bgcolor:"#f9edeb",borderRadius:2,flexShrink:0}}>{icon}</Box><Typography variant="body2" sx={{color:"#606773",fontWeight:600}}>{title}</Typography></Box>
    <Typography component="div" variant="h5" sx={{overflowWrap:"anywhere",fontSize:"1.35rem",mb:.75}}><Chip label={value} color={color} variant="outlined" sx={{maxWidth:"100%",fontWeight:700}}/></Typography>
    <Typography variant="caption" sx={{color:"#606773"}}>{detail}</Typography>
  </Paper>;
}

export default function MonitoringDashboard({onSessionExpired}) {
  const [snapshot,setSnapshot]=useState(null),[loading,setLoading]=useState(false),[error,setError]=useState("");
  const busy=useRef(false), controller=useRef(null);
  const refresh=useCallback(async()=>{
    if(busy.current)return;
    busy.current=true;setLoading(true);
    const signal=new AbortController();controller.current=signal;
    try {
      const {data}=await api.get("admin/monitoring",{signal:signal.signal,timeout:15000});
      if(!signal.signal.aborted){setSnapshot(data);setError("");}
    } catch(err) {
      if(!signal.signal.aborted){
        if(err.response?.status===401)onSessionExpired?.();
        else setError("Monitoring data is unavailable. Values shown may be stale; try again.");
      }
    } finally {
      if(controller.current===signal){busy.current=false;controller.current=null;if(!signal.signal.aborted)setLoading(false);}
    }
  },[onSessionExpired]);
  useEffect(()=>{
    refresh();
    const timer=setInterval(()=>{if(document.visibilityState==="visible")refresh();},60000);
    return ()=>{clearInterval(timer);controller.current?.abort();controller.current=null;busy.current=false;};
  },[refresh]);
  const db=snapshot?.database, security=snapshot?.security, email=snapshot?.email, turnstile=snapshot?.turnstile;
  const hasSnapshot=Boolean(snapshot);
  return <Box sx={{p:0,display:"grid",gap:2.5}}>
    <Box sx={{display:"flex",flexWrap:"wrap",alignItems:"center",justifyContent:"space-between",gap:2}}>
      <Box><Typography variant="h6">System overview</Typography><Typography variant="body2" sx={{color:"#606773"}}>Last checked: {formatDate(snapshot?.checkedAt)} · Refreshes every minute while open</Typography></Box>
      <Button variant="outlined" startIcon={<Refresh/>} onClick={refresh} disabled={loading}>Refresh now</Button>
    </Box>
    {loading&&<LinearProgress aria-label="Updating monitoring data"/>}
    {error&&<Alert severity="warning">{error}</Alert>}
    <Box sx={{display:"grid",gridTemplateColumns:{xs:"minmax(0,1fr)",sm:"repeat(2,minmax(0,1fr))",lg:"repeat(3,minmax(0,1fr))"},gap:1.5}}>
      <Metric title="API" value={hasSnapshot?"Reachable":"Unknown"} detail="Current authenticated snapshot, not historical uptime" icon={<Speed/>} color={hasSnapshot?"success":"default"}/>
      <Metric title="Supabase database" value={db?.status==="reachable"?"Reachable":db?"Unavailable":"Unknown"} detail={db?.latencyMs!=null?db.latencyMs+" ms · read-only database probe":"Read-only connectivity check"} icon={<Storage/>} color={db?.status==="reachable"?"success":db?"error":"default"}/>
      <Metric title="SMTP email" value={email?email.configured?"Configured":"Not configured":"Unknown"} detail="Configuration only; no test email sent" icon={<MailOutline/>} color={email?.configured?"success":email?"warning":"default"}/>
      <Metric title="Administrator MFA" value={security?security.mfaVerified?"Verified":"Not verified":"Unknown"} detail={security?.mfaRequired?"Required for administrator access":"MFA policy status"} icon={<VerifiedUser/>} color={security?.mfaVerified?"success":security?"warning":"default"}/>
      <Metric title="Cloudflare Turnstile" value={turnstile?turnstile.configured?"Configured":"Not configured":"Unknown"} detail="Server-side settings; not a live challenge test" icon={<Security/>} color={turnstile?.configured?"success":turnstile?"warning":"default"}/>
      <Metric title="Persistent sessions" value={security?security.persistentSessions?"Enabled":"Disabled":"Unknown"} detail="Server-side session storage and revocation" icon={<Security/>} color={security?.persistentSessions?"success":security?"warning":"default"}/>
    </Box>
    <Box sx={{display:"grid",gridTemplateColumns:{xs:"minmax(0,1fr)",md:"repeat(3,minmax(0,1fr))"},gap:1.5}}>
      {[["Active administrator sessions",security?.activeSessions],["Sign-in failures / blocks (24h)",security?.failedAttempts24h],["Successful sign-ins (24h)",security?.successfulLogins24h]].map(([name,value])=><Paper key={name} variant="outlined" sx={{p:2, bgcolor:"#ffffff"}}><Typography variant="body2" sx={{color:"#606773"}}>{name}</Typography><Typography variant="h5" sx={{mt:1}}>{label(value)}</Typography></Paper>)}
    </Box>
    <Paper variant="outlined" sx={{p:{xs:1.5,sm:2.5},bgcolor:"#ffffff",minWidth:0}}>
      <Typography variant="h6" sx={{mb:1}}>Recent security activity</Typography>
      <Typography variant="body2" sx={{color:"#606773",mb:2}}>Latest 12 events in the last 24 hours. No passwords, codes or personal data are displayed.</Typography>
      {!Array.isArray(security?.events)?<Typography color="text.secondary">Activity is unavailable.</Typography>:security.events.length===0?<Typography color="text.secondary">No recorded events in this period.</Typography>:security.events.map((event,i)=><Box key={event.createdAt+"-"+i} sx={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:.5,py:1.5,borderTop:"1px solid #dedfdd"}}><Typography variant="body2" sx={{color:"#171c24"}}>{eventLabels[event.event]||"Security event"}</Typography><Typography variant="caption" sx={{color:"#606773"}}>{formatDate(event.createdAt)}</Typography></Box>)}
    </Paper>
    <Paper variant="outlined" sx={{p:2,bgcolor:"#ffffff"}}><Typography variant="h6" sx={{mb:1}}>External monitoring</Typography><Typography variant="body2" sx={{color:"#606773",mb:2}}>Open the original dashboards for deployment history, audit reports, database operations and delivery logs.</Typography><Box sx={{display:"flex",flexWrap:"wrap",gap:1}}>{links.map(([name,href])=><Button key={name} component="a" href={href} target="_blank" rel="noopener noreferrer" endIcon={<Launch/>} variant="outlined" size="small">{name}</Button>)}</Box></Paper>
  </Box>;
}
