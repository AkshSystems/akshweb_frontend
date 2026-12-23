import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { capabilities, enquiryHref, serviceHref } from "../content/capabilities.js";
import { PageHero, SectionHead, CTA, EmptyState, Arrow } from "../components/premium/Design.jsx";
import { isActive } from "../components/premium/usePublicData.js";
import { api } from "../services/api.js";

function ServiceDetail({service}) {
  return <>
    <PageHero label="Our services" title={service.title} text={service.description||service.summary}>
      <Link className="ph-button" to={enquiryHref(`Enquiry: ${service.title}`)}>Discuss this service <Arrow/></Link>
    </PageHero>
    <section className="ph-section"><div className="ph-container ph-detail-grid">
      <div><Link className="ph-text-link" to="/services">← All services</Link><h2>{service.detail?"How we can help":"Service overview"}</h2><p className="ph-lead ph-preserve">{service.detail || service.description || service.summary}</p></div>
      {service.deliverables?.length>0 && <aside className="ph-detail-aside"><h3>What this can include</h3><ul className="ph-checklist">{service.deliverables.map(d=><li key={d}>{d}</li>)}</ul></aside>}
    </div></section>
    <section className="ph-section ph-soft"><div className="ph-container"><SectionHead title="Explore related capabilities."/><div className="ph-related">{capabilities.filter(c=>c.slug!==service.slug).map(c=><Link key={c.slug} to={serviceHref(c.slug)}>{c.title}<Arrow diagonal/></Link>)}</div></div></section>
    <CTA/>
  </>;
}
export default function ServiceDetailPage() {
  const {slug} = useParams();
  const service = capabilities.find(c=>c.slug===slug);
  return service ? <ServiceDetail service={service}/> : <section className="ph-section"><div className="ph-container"><EmptyState title="Service not found" text="Explore our other capabilities." to="/services" action="All services"/></div></section>;
}
export function CatalogDetailPage() {
  const {id} = useParams();
  const [state,setState] = useState({loading:true});
  useEffect(()=>{
    const controller=new AbortController();
    setState({loading:true});
    api.get(`services/${encodeURIComponent(id)}`,{signal:controller.signal})
      .then(({data})=>{if(!controller.signal.aborted)setState({service:data&&isActive(data)?data:null});})
      .catch(()=>{if(!controller.signal.aborted)setState({service:null});});
    return ()=>controller.abort();
  },[id]);
  if(state.loading)return <section className="ph-section"><div className="ph-container" role="status">Loading service…</div></section>;
  return state.service?<ServiceDetail service={state.service}/>:<section className="ph-section"><div className="ph-container"><EmptyState title="Service unavailable" text="This service may no longer be published." to="/services" action="All services"/></div></section>;
}
