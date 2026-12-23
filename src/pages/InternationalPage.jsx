import { Link } from "react-router-dom";
import { PageHero, SectionHead, CTA, Arrow } from "../components/premium/Design.jsx";
import { markets } from "../content/international.js";
import { capabilities, serviceHref, enquiryHref } from "../content/capabilities.js";

export default function InternationalPage(){
  return <>
    <PageHero label="Working together across borders" title="Software and web development for international businesses" text="AKSH Systems Private Limited is an India-based technology services company. We welcome enquiries from teams in India, the US, UK, UAE, Canada and Australia.">
      <Link className="ph-button" to={enquiryHref("International project consultation")}>Discuss your project <Arrow/></Link>
    </PageHero>
    <section className="ph-section"><div className="ph-container">
      <SectionHead title="Plan a remote technology engagement." text="A useful brief starts with the business problem, the people using the system and the constraints on delivery. The details below are planning considerations, not claims of offices or past projects in each market."/>
      <div className="ph-values-grid">{markets.map(m=><article key={m.name}><h3>{m.name}</h3><p><strong>{m.focus}</strong></p><p>{m.considerations}</p></article>)}</div>
    </div></section>
    <section className="ph-section ph-soft"><div className="ph-container">
      <SectionHead title="Agree on how the work will happen." text="We propose a delivery approach during discovery, taking account of your team's working hours and requirements."/>
      <div className="ph-values-grid">
        <article><h3>Scope and estimates</h3><p>Agree on deliverables, priorities, dependencies, currency and milestones before work begins. Scope changes are reviewed against the agreed plan.</p></article>
        <article><h3>Communication and access</h3><p>Identify a project contact, shared review process and suitable meeting windows. Decide who needs access to the development and review environments.</p></article>
        <article><h3>Data and deployment</h3><p>Discuss hosting locations, vendor requirements, sensitive data, security controls and acceptance tests. Confirm applicable obligations with qualified advisers where necessary.</p></article>
        <article><h3>Handover and support</h3><p>Agree on source code ownership, documentation, release responsibilities and optional maintenance before launch. Support scope and availability depend on the agreement.</p></article>
      </div>
      <p><Link className="ph-text-link" to="/resources/software-project-brief">Use our software project brief checklist <Arrow/></Link></p>
    </div></section>
    <section className="ph-section"><div className="ph-container"><SectionHead title="Explore our services."/><div className="ph-related">{capabilities.map(c=><Link key={c.slug} to={serviceHref(c.slug)}>{c.title}<Arrow diagonal/></Link>)}</div><p>Our registered office is in Gopalganj, Bihar, India. <Link to="/about" className="ph-text-link">About AKSH Systems <Arrow/></Link></p></div></section>
    <CTA title="Discuss your international project." text="Share your requirements, location, desired delivery window and preferred working arrangement."/>
  </>;
}
