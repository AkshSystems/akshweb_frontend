import { Link } from "react-router-dom";
import { PageHero, SectionHead, CTA, Arrow } from "../components/premium/Design.jsx";
import { projectBrief } from "../content/international.js";

export default function ProjectBriefPage(){
  return <>
    <PageHero label="Engineering resource" title="Software project brief template and checklist" text="A practical, vendor-neutral starting point for planning a software or website project. Use it to clarify requirements, compare proposals and reduce avoidable ambiguity before development begins.">
      <a className="ph-button" href="/software-project-brief.txt" download>Download editable template <Arrow/></a>
    </PageHero>
    <section className="ph-section"><div className="ph-container">
      <SectionHead title="Build your project brief." text="Start with the information you know. Mark uncertain answers as open questions rather than inventing requirements."/>
      <div className="ph-values-grid">{projectBrief.map(g=><article key={g.title}><h3>{g.title}</h3><ul className="ph-checklist">{g.prompts.map(p=><li key={p}>{p}</li>)}</ul></article>)}</div>
    </div></section>
    <section className="ph-section ph-soft"><div className="ph-container">
      <SectionHead title="Example: a customer booking portal." text="Illustrative scenario, not a client case study."/>
      <div className="ph-values-grid">
        <article><h3>Goal and first release</h3><p>Reduce manual booking coordination. First release: customer booking, staff schedule management, and booking confirmations. Defer loyalty features until the workflow is tested.</p></article>
        <article><h3>Acceptance criteria</h3><p>A customer can choose an available slot; double bookings are prevented; staff can reschedule a booking; confirmations use the agreed delivery method.</p></article>
        <article><h3>Questions to resolve</h3><p>Who can see personal data? What happens when a confirmation fails? Is calendar integration required? Which users approve the release?</p></article>
      </div>
      <p>Compare proposals against the same brief, not just the quoted price. Ask each provider to explain assumptions, exclusions, testing, handover and maintenance.</p>
      <div className="ph-related"><Link to="/services/software-engineering">Custom software engineering <Arrow diagonal/></Link><Link to="/services/web-development">Web development <Arrow diagonal/></Link><Link to="/international">Working across borders <Arrow diagonal/></Link></div>
    </div></section>
    <CTA title="Ready to discuss your brief?" text="Share a summary of your requirements with our team. You do not need to complete every field before starting a conversation."/>
  </>;
}
