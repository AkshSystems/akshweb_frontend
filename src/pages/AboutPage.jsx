import { Link } from "react-router-dom";
import { PageHero, SectionHead, Approach, CTA, Arrow } from "../components/premium/Design.jsx";

const values = [
  ["Integrity", "Honest communication about scope, timelines, trade-offs and risks."],
  ["Craft", "Maintainable code, useful user experiences and reliable systems."],
  ["Partnership", "Working alongside clients, sharing context and knowledge throughout."],
  ["Security & privacy", "Considering data handling, access controls and risk from the start."],
  ["Continuous learning", "Staying curious and making considered choices about new technology."],
  ["Impact", "Measuring progress against meaningful outcomes for users and the business."],
];
const policies = [
  ["Code of conduct & workplace respect","We are committed to a professional environment free of harassment, discrimination and retaliation, with courtesy, constructive feedback and accountability."],
  ["Confidentiality & data handling","Client information, credentials and business context are handled on a need-to-know basis, in alignment with agreed contractual requirements."],
  ["Quality, testing & delivery","We define acceptance criteria, use appropriate testing and plan controlled releases, handovers and rollback paths."],
  ["Privacy & cookies","Our website collects information you submit through its contact or application forms to respond to your requests. Contact us for more information about data processing."],
  ["Equal opportunity & hiring","We welcome applicants from diverse backgrounds and evaluate skills, experience and role fit."],
  ["Vendor & subcontractor standards","Third-party access and responsibilities are subject to agreed security and contractual obligations."],
];
export default function AboutPage() {
  return <>
    <PageHero label="About AKSH Systems" title={<>Engineering with<br/>purpose and integrity.</>} text="We are an independent software and technology services company built around practical problem-solving, thoughtful design and long-term value."/>
    <section className="ph-section"><div className="ph-container ph-about-intro">
      <div><p className="ph-eyebrow">Company overview</p><h2>Technology should make your business stronger.</h2></div>
      <div><p className="ph-lead"><strong>AKSH Systems Private Limited</strong> helps organizations design, build and evolve digital products and internal platforms.</p><p>Whether you are launching a customer-facing experience, modernizing legacy systems, integrating services or moving to the cloud, we bring together product thinking and engineering discipline. We aim to make technology decisions clear and the results useful.</p><Link to="/services" className="ph-text-link">Explore our capabilities <Arrow/></Link></div>
    </div></section>
    <section className="ph-section ph-soft" aria-labelledby="company-information"><div className="ph-container ph-about-intro">
      <div><h2 id="company-information">About our company and services</h2><p>AKSH Systems Private Limited is an IT services company with its registered office in Gopalganj, Bihar, India (841428). We welcome enquiries from businesses in India, the United States, United Kingdom, UAE, Canada and Australia.</p></div>
      <div><h3>What does AKSH Systems do?</h3><p>We offer custom software engineering, web development, mobile app development, cloud services, cybersecurity and AI-enabled workflow automation. Engagements begin with discovery and scope agreement; estimates and delivery plans depend on the requirements.</p>
        <p><strong>Business enquiries:</strong> <a href="mailto:contact@akshsystems.com">contact@akshsystems.com</a> · <a href="tel:+919128461910">+91 9128461910</a></p>
        <p><strong>Official profiles:</strong> <a href="https://www.linkedin.com/company/akshsystems/" rel="noopener noreferrer">LinkedIn</a> · <a href="https://www.instagram.com/akshsystems/" rel="noopener noreferrer">Instagram</a></p>
        <p><Link to="/international" className="ph-text-link">How international engagements work <Arrow/></Link></p>
        <Link to="/contact" className="ph-text-link">Contact our team <Arrow/></Link>
      </div>
    </div></section>
    <section className="ph-section ph-soft"><div className="ph-container"><SectionHead label="Mission & vision" title="What guides us."/><div className="ph-mission-grid"><article><p className="ph-eyebrow">Our mission</p><h3>Make dependable software the default.</h3><p>Reduce uncertainty through sound planning, tested releases and systems that teams can understand and extend.</p></article><article><p className="ph-eyebrow">Our vision</p><h3>A trusted partner across the product lifecycle.</h3><p>Help organizations turn ideas into useful products, from discovery and architecture through ongoing improvement.</p></article></div></div></section>
    <section className="ph-section"><div className="ph-container"><SectionHead label="Core values" title="How we show up." text="These principles shape our engineering decisions, collaboration and delivery."/><div className="ph-values-grid">{values.map(([title,desc])=><article key={title}><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>
    <Approach/>
    <section id="policies" className="ph-section"><div className="ph-container ph-policies"><div><p className="ph-eyebrow">Company policies</p><h2>Standards you can expect.</h2><p>These summaries describe how we aim to operate. Applicable laws and formal agreements take precedence.</p><Link to="/policies" className="ph-text-link">Read our full policies <Arrow/></Link></div><div>{policies.map(([title,desc])=><details key={title}><summary>{title}</summary><p>{desc}</p></details>)}</div></div></section>
    <CTA/>
  </>;
}
