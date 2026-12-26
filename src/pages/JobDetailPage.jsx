import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Turnstile,useBotChallenge } from "../components/Turnstile.jsx";
import { api } from "../services/api.js";
import { PageHero, Arrow, EmptyState } from "../components/premium/Design.jsx";
import { SeoHead } from "../seo/SeoHead.jsx";
import { jobMeta, pendingMeta } from "../seo/metadata.js";
import { isOpen } from "../components/premium/usePublicData.js";

const initialForm={name:"",email:"",phone:"",resumeUrl:"",coverLetter:""};
function validExternal(value){
  try { const url=new URL(value); return ["https:","http:"].includes(url.protocol)?url.href:null; } catch { return null; }
}
function ApplicationForm({job}){
  const challenge=useBotChallenge();
  const [form,setForm]=useState(initialForm);
  const [status,setStatus]=useState(null);
  const [submitting,setSubmitting]=useState(false);
  const guard=useRef(false);
  function update(e){setForm(f=>({...f,[e.target.name]:e.target.value}));}
  async function submit(e){
    e.preventDefault();
    if(guard.current||!challenge.ready) return;
    guard.current=true;setSubmitting(true);setStatus(null);
    try {
      const {status:code,data}=await api.post("applications",{jobId:job.id||job._id,turnstileToken:challenge.token,...Object.fromEntries(Object.entries(form).map(([k,v])=>[k,v.trim()||undefined]))});
      if(code!==201||!(data.id||data._id)) throw new Error("Application could not be confirmed.");
      setStatus({ok:true,text:"Application submitted successfully. Our team will review it."});
      setForm(initialForm);
    } catch(error){
      setStatus({ok:false,text:error.response?.status===422?"Please check your details and résumé link.":error.response?.status===400?"This position may no longer be accepting applications.":"We could not confirm your application. Please check with our team before retrying."});
    }finally{guard.current=false;setSubmitting(false);challenge.reset();}
  }
  return <section className="ph-application" id="apply"><h2>Apply for this role</h2><p>Share your contact details and a link to your résumé.</p>
    {status&&<p role={status.ok?"status":"alert"} className={status.ok?"ph-status ph-success":"ph-status ph-error"}>{status.text}</p>}
    <form method="post" onSubmit={submit} className="ph-quick-form" aria-busy={submitting}>
      <label>Full name<input name="name" autoComplete="name" required maxLength={120} value={form.name} onChange={update}/></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={update}/></label>
      <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={update}/></label>
      <label>Résumé link<input name="resumeUrl" type="url" maxLength={2000} required value={form.resumeUrl} onChange={update} placeholder="https://…"/></label>
      <label>Cover letter (optional)<textarea name="coverLetter" rows={5} maxLength={10000} value={form.coverLetter} onChange={update}/></label>
      <p className="ph-form-note">We use your details and résumé link to review your application. Read our <Link to="/policies#privacy" target="_blank" rel="noopener noreferrer" aria-label="Privacy policy (opens in a new tab)">privacy policy</Link> before submitting.</p>
      <Turnstile challenge={challenge} action="application"/>
      <button className="ph-button" disabled={submitting||!challenge.ready}>{submitting?"Submitting…":"Submit application"}<Arrow/></button>
    </form>
  </section>;
}
export default function JobDetailPage(){
  const {id}=useParams();
  const [state,setState]=useState({loading:true});
  useEffect(()=>{
    const controller=new AbortController();
    setState({loading:true});
    api.get(`jobs/${encodeURIComponent(id)}`,{signal:controller.signal}).then(({data})=>{
      if(!controller.signal.aborted)setState({job:data||null});
    }).catch(()=>{if(!controller.signal.aborted)setState({job:null});});
    return ()=>controller.abort();
  },[id]);
  const path="/career/"+encodeURIComponent(id);
  if(state.loading) return <><SeoHead data={pendingMeta(path)}/><section className="ph-section"><div className="ph-container" role="status">Loading job details…</div></section></>;
  if(!state.job) return <><SeoHead data={jobMeta(path,null)}/><section className="ph-section"><div className="ph-container"><EmptyState title="Position unavailable" text="This role may have been removed." to="/career" action="All opportunities"/></div></section></>;
  const job=state.job, open=isOpen(job), external=validExternal(job.apply_url||job.applyUrl);
  const details=[["Department",job.department],["Location",job.location],["Employment",job.employment_type||job.employmentType],["Experience",job.experience_required||job.experienceRequired],["Salary range",job.salary_range||job.salaryRange]].filter(([,v])=>v);
  return <>
    <SeoHead data={jobMeta(path,job)}/>
    <PageHero label="Careers" title={job.title} text={[job.department, job.location,job.employment_type||job.employmentType].filter(Boolean).join(" · ") || "AKSH Systems"}>
      {open&&<a className="ph-button" href="#apply">Apply for this role <Arrow/></a>}
    </PageHero>
    <section className="ph-section"><div className="ph-container ph-detail-grid">
      <div><Link to="/career" className="ph-text-link">← All opportunities</Link><h2>Role overview</h2><p className="ph-preserve">{job.description}</p>
        {job.requirements?.length>0&&<><h2>Requirements</h2><ul className="ph-checklist">{job.requirements.map((r,i)=><li key={i}>{r}</li>)}</ul></>}
        {!open&&<p className="ph-status ph-error">This role is no longer accepting applications.</p>}
        {open&&<ApplicationForm key={job.id||job._id} job={job}/>}
      </div><aside className="ph-detail-aside"><h3>Position details</h3><dl>{details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{open&&external&&<a className="ph-text-link" href={external} target="_blank" rel="noopener noreferrer">External application page <Arrow diagonal/></a>}</aside>
    </div></section>
  </>;
}
