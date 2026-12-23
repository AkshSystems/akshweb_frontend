import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { capabilities, enquiryHref, serviceHref } from "../content/capabilities.js";
import { buyerGuides } from "../content/buyerGuides.js";
import { serviceDetails } from "../content/serviceDetails.js";
import { PageHero, SectionHead, CTA, EmptyState, Arrow } from "../components/premium/Design.jsx";
import { SeoHead } from "../seo/SeoHead.jsx";
import { excluded } from "../seo/metadata.js";
import { isActive } from "../components/premium/usePublicData.js";
import { api } from "../services/api.js";

function ServiceContent({ details }) {
  return <>
    <section className="ph-svc-section ph-soft" aria-labelledby="svc-offerings">
      <div className="ph-container">
        <h2 className="ph-svc-heading" id="svc-offerings">Explore our offerings</h2>
        <div className="ph-svc-offerings">
          {details.offerings.map(offering => (
            <article key={offering.title} className="ph-svc-offering">
              <span className="ph-svc-accent" aria-hidden="true" />
              <h3>{offering.title}</h3>
              <p>{offering.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="ph-svc-section" aria-labelledby="svc-use-cases">
      <div className="ph-container">
        <h2 className="ph-svc-heading" id="svc-use-cases">Business use cases</h2>
        <p className="ph-svc-intro">Examples of the kinds of requirements an engagement can address.</p>
        <div className="ph-svc-use-cases">
          {details.useCases.map(useCase => (
            <article key={useCase.title}>
              <h3>{useCase.title}</h3>
              <p>{useCase.text}</p>
            </article>
          ))}
        </div>
        <div className="ph-svc-outcomes">
          <div><h3>What we aim to achieve</h3><p>We agree on the desired outcomes and acceptance criteria during discovery.</p></div>
          <ul className="ph-checklist">{details.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
        </div>
      </div>
    </section>
    <section className="ph-svc-section ph-dark" aria-labelledby="svc-delivery">
      <div className="ph-container">
        <h2 className="ph-svc-heading" id="svc-delivery">How we deliver</h2>
        <p className="ph-svc-intro">A structured approach from the initial conversation to an agreed handover.</p>
        <ol className="ph-steps ph-svc-steps">
          {details.delivery.map((step, index) => (
            <li key={step.title}>
              <span className="ph-step-no">{String(index + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
    <section className="ph-svc-section ph-soft" aria-labelledby="svc-technologies">
      <div className="ph-container">
        <h2 className="ph-svc-heading" id="svc-technologies">Technology &amp; implementation options</h2>
        <p className="ph-svc-intro">Illustrative technologies and practices. We recommend the final stack based on the scope, existing systems and long-term maintenance needs.</p>
        <div className="ph-svc-tech">
          {details.technologies.map(group => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="ph-svc-section" aria-labelledby="svc-faq">
      <div className="ph-container ph-svc-faq">
        <div><h2 className="ph-svc-heading" id="svc-faq">Frequently asked questions</h2><p className="ph-svc-intro">Useful things to know before discussing your requirements.</p></div>
        <div className="ph-svc-faq-list">
          {details.faqs.map(faq => (
            <details key={faq.question}>
              <summary>{faq.question}<span aria-hidden="true" /></summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  </>;
}

function BuyerGuide({ guide }) {
  return <section className="ph-svc-section ph-soft" aria-labelledby="svc-buyer-guide">
    <div className="ph-container">
      <h2 className="ph-svc-heading" id="svc-buyer-guide">{guide.title}</h2>
      <p className="ph-svc-intro">{guide.answer}</p>
      <div className="ph-svc-offerings">{guide.decisions.map(item=><article className="ph-svc-offering" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      <div className="ph-svc-outcomes"><div><h3>What to prepare before a consultation</h3><p>These details help us understand your requirements and scope the next step.</p></div><ul className="ph-checklist">{guide.prepare.map(item=><li key={item}>{item}</li>)}</ul></div>
    </div>
  </section>;
}

function ServiceDetail({ service, details }) {
  const enquiry = enquiryHref(`Enquiry: ${service.title}`);
  return <div className={details ? "ph-svc-detail" : undefined}>
    <PageHero label="Our services" title={service.title} text={service.description || service.summary}>
      <Link className="ph-button" to={enquiry}>Discuss this service <Arrow/></Link>
    </PageHero>
    <section className={details ? "ph-svc-section" : "ph-section"}>
      <div className="ph-container ph-detail-grid">
        <div>
          <Link className="ph-text-link" to="/services">← All services</Link>
          <h2>{service.detail ? "How we can help" : "Service overview"}</h2>
          <p className="ph-lead ph-preserve">{details?.overview || service.detail || service.description || service.summary}</p>
        </div>
        {service.deliverables?.length > 0 && (
          <aside className="ph-detail-aside">
            <h3>What this can include</h3>
            <ul className="ph-checklist">{service.deliverables.map(deliverable => <li key={deliverable}>{deliverable}</li>)}</ul>
          </aside>
        )}
      </div>
    </section>
    {details && <ServiceContent details={details}/>}
    {details && buyerGuides[service.slug] && <BuyerGuide guide={buyerGuides[service.slug]}/>}
    <section className={`${details ? "ph-svc-section" : "ph-section"} ph-soft`}>
      <div className="ph-container">
        <SectionHead title="Explore related capabilities."/>
        {details && <p><Link to="/resources/software-project-brief" className="ph-text-link">Plan your project with our brief checklist <Arrow/></Link></p>}
        <div className="ph-related">
          {capabilities.filter(c => c.slug !== service.slug).map(c => <Link key={c.slug} to={serviceHref(c.slug)}>{c.title}<Arrow diagonal/></Link>)}
        </div>
      </div>
    </section>
    {details ? (
      <section className="ph-svc-section ph-cta">
        <div className="ph-container ph-cta-inner">
          <div><h2>Let’s discuss your requirements.</h2><p>Tell us what you want to achieve and we can explore the right scope, technology and delivery approach together.</p></div>
          <Link className="ph-button ph-button-light" to={enquiry}>Discuss this service <Arrow/></Link>
        </div>
      </section>
    ) : <CTA/>}
  </div>;
}

export default function ServiceDetailPage() {
  const {slug} = useParams();
  const service = capabilities.find(c => c.slug === slug);
  return service ? <ServiceDetail key={service.slug} service={service} details={serviceDetails[service.slug]}/> : <section className="ph-section"><div className="ph-container"><EmptyState title="Service not found" text="Explore our other capabilities." to="/services" action="All services"/></div></section>;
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
  if(state.loading)return <><SeoHead data={excluded("Service catalog")}/><section className="ph-section"><div className="ph-container" role="status">Loading service…</div></section></>;
  return <><SeoHead data={excluded(state.service?.title||"Service unavailable")}/>{state.service?<ServiceDetail service={state.service}/>:<section className="ph-section"><div className="ph-container"><EmptyState title="Service unavailable" text="This service may no longer be published." to="/services" action="All services"/></div></section>}</>;
}
