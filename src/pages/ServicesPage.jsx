import { Link } from "react-router-dom";
import { PageHero, SectionHead, ServiceCards, CTA, Arrow } from "../components/premium/Design.jsx";
import { usePublicData, isActive } from "../components/premium/usePublicData.js";
import { enquiryHref } from "../content/capabilities.js";

export default function ServicesPage() {
  const { items, loading, error, retry } = usePublicData("services", "?active=true");
  const active = items.filter(isActive);
  return <>
    <PageHero label="Our services" title={<>The right technology.<br/>For real business needs.</>} text="From customer-facing experiences to internal platforms and infrastructure, we help you make informed technology decisions and turn them into dependable solutions." />
    <section className="ph-section"><div className="ph-container">
      <SectionHead title="Explore our capabilities." text="Select an area to understand how we can help and what an engagement may include." />
      <ServiceCards/>
      <p><Link to="/international" className="ph-text-link">Working with international businesses <Arrow/></Link></p>
      <p><Link to="/resources/software-project-brief" className="ph-text-link">Download our software project brief <Arrow/></Link></p>
    </div></section>
    <section className="ph-section ph-soft"><div className="ph-container">
      <SectionHead label="Service catalog" title="Current offerings." text="Explore the service information published by our team."/>
      {loading && <p role="status">Loading service catalog…</p>}
      {error && <div className="ph-empty"><h3>Catalog unavailable</h3><p>You can still explore our capabilities above.</p><button className="ph-button ph-button-outline" onClick={retry}>Try again</button></div>}
      {!loading && !error && active.length===0 && <p>Contact our team for details about available services.</p>}
      <div className="ph-catalog-grid">{active.map(service=><article key={service.id||service._id} className="ph-catalog-card">
        <h3>{service.title}</h3><p>{service.summary||service.description}</p>
        <Link className="ph-text-link" to={`/services/catalog/${service.id||service._id}`}>View service <Arrow/></Link>
        <Link className="ph-button ph-button-outline" to={enquiryHref(`Enquiry: ${service.title}`)}>Discuss this service <Arrow/></Link>
      </article>)}</div>
    </div></section>
    <CTA/>
  </>;
}
