import { Link } from "react-router-dom";
import { Arrow, PageHero } from "../components/premium/Design.jsx";
import { legalContact, terms, policies } from "../content/legalContent.js";

function LegalPage({ document, relatedPath, relatedLabel }) {
  return <>
    <PageHero label="Legal & governance" title={document.title} text={document.intro}/>
    <section className="ph-section ph-legal-section">
      <div className="ph-container ph-legal-layout">
        <aside className="ph-legal-sidebar">
          <nav aria-label="Page contents">
            <h2>On this page</h2>
            <ul>{document.sections.map(section=><li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ul>
          </nav>
          <Link className="ph-text-link" to={relatedPath}>{relatedLabel}<Arrow/></Link>
        </aside>
        <article className="ph-legal-document" aria-label={document.title}>
          <p className="ph-legal-summary">{document.summary}</p>
          {document.sections.map(section=><section className="ph-legal-clause" key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            {section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
          </section>)}
          <div className="ph-legal-contact">
            <h2>Contact AKSH Systems</h2>
            <p>AKSH Systems Private Limited · Gopalganj, Bihar, India</p>
            <a className="ph-text-link" href={`mailto:${legalContact}`}>{legalContact}<Arrow diagonal/></a>
            <Link className="ph-text-link" to="/contact">Company contact details<Arrow/></Link>
          </div>
        </article>
      </div>
    </section>
  </>;
}
export function TermsPage() {
  return <LegalPage document={terms} relatedPath="/policies" relatedLabel="Read our policies"/>;
}
export function PoliciesPage() {
  return <LegalPage document={policies} relatedPath="/terms-and-conditions" relatedLabel="Read terms & conditions"/>;
}
