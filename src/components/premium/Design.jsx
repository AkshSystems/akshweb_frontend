import { Link } from "react-router-dom";
import logo from "../../assets/logo-white1.png";
import { capabilities, serviceHref, enquiryHref, steps } from "../../content/capabilities.js";

// Existing Google Material Icons (Apache-2.0), rendered without MUI runtime CSS.
const iconPaths = {"CodeRounded": "M8.7 15.9 4.8 12l3.9-3.9c.39-.39.39-1.01 0-1.4a.984.984 0 0 0-1.4 0l-4.59 4.59c-.39.39-.39 1.02 0 1.41l4.59 4.6c.39.39 1.01.39 1.4 0s.39-1.01 0-1.4m6.6 0 3.9-3.9-3.9-3.9a.984.984 0 0 1 0-1.4c.39-.39 1.01-.39 1.4 0l4.59 4.59c.39.39.39 1.02 0 1.41l-4.59 4.6c-.39.39-1.01.39-1.4 0a.984.984 0 0 1 0-1.4", "LanguageRounded": "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2m6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56M12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96M4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56m2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8M12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96M14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2m.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56M16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2z", "PhoneIphoneRounded": "M15.5 1h-8C6.12 1 5 2.12 5 3.5v17C5 21.88 6.12 23 7.5 23h8c1.38 0 2.5-1.12 2.5-2.5v-17C18 2.12 16.88 1 15.5 1m-4 21c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5m4.5-4H7V4h9z", "CloudOutlined": "M12 6c2.62 0 4.88 1.86 5.39 4.43l.3 1.5 1.53.11c1.56.1 2.78 1.41 2.78 2.96 0 1.65-1.35 3-3 3H6c-2.21 0-4-1.79-4-4 0-2.05 1.53-3.76 3.56-3.97l1.07-.11.5-.95C8.08 7.14 9.94 6 12 6m0-2C9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96C18.67 6.59 15.64 4 12 4", "SecurityRounded": "m11.19 1.36-7 3.11C3.47 4.79 3 5.51 3 6.3V11c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V6.3c0-.79-.47-1.51-1.19-1.83l-7-3.11c-.51-.23-1.11-.23-1.62 0M12 11.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11z", "AutoAwesomeOutlined": "m19 9 1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25zm0 6-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25zm-7.5-5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12zm-1.51 3.49L9 15.17l-.99-2.18L5.83 12l2.18-.99L9 8.83l.99 2.18 2.18.99z", "ArrowForwardRounded": "M5 13h11.17l-4.88 4.88c-.39.39-.39 1.03 0 1.42s1.02.39 1.41 0l6.59-6.59c.39-.39.39-1.02 0-1.41l-6.58-6.6a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41L16.17 11H5c-.55 0-1 .45-1 1s.45 1 1 1", "ArrowOutwardRounded": "M6 7c0 .55.45 1 1 1h7.59l-8.88 8.88c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0L16 9.41V17c0 .55.45 1 1 1s1-.45 1-1V7c0-.55-.45-1-1-1H7c-.55 0-1 .45-1 1"};
function PublicIcon({name,className}) {
  return <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" focusable="false" aria-hidden="true" className={className}><path d={iconPaths[name]}/></svg>;
}

export function Brand() {
  return (
    <Link to="/" className="ph-brand" aria-label="AKSH Systems home">
      <img src={logo} alt="" width="38" height="38" />
      <span><strong>AKSH</strong> SYSTEMS</span>
    </Link>
  );
}
export function Arrow({ diagonal = false }) {
  return <PublicIcon name={diagonal ? "ArrowOutwardRounded" : "ArrowForwardRounded"} className="ph-arrow"/>;
}
export function PageHero({ label, title, text, children }) {
  return <header className="ph-page-hero">
    <div className="ph-container ph-page-hero-inner">
      <div><p className="ph-eyebrow">{label}</p><h1>{title}</h1></div>
      <div><p className="ph-lead">{text}</p>{children}</div>
    </div>
  </header>;
}
export function SectionHead({ label, title, text, action }) {
  return <div className="ph-section-head">
    <div>{label && <p className="ph-eyebrow">{label}</p>}<h2>{title}</h2></div>
    <div>{text && <p>{text}</p>}{action}</div>
  </div>;
}
const serviceIcons = ["CodeRounded", "LanguageRounded", "PhoneIphoneRounded", "CloudOutlined", "SecurityRounded", "AutoAwesomeOutlined"];
export function ServiceCards({ items = capabilities }) {
  return <div className="ph-service-grid">
    {items.map(item => {
      const icon = serviceIcons[capabilities.findIndex(c => c.slug === item.slug)] || "CodeRounded";
      return <Link className="ph-service-card" key={item.slug} to={serviceHref(item.slug)}>
        <div className="ph-service-top"><span className="ph-service-icon"><PublicIcon name={icon}/></span><Arrow diagonal/></div>
        <h3>{item.title}</h3><p>{item.description}</p>
        <span className="ph-card-link">Explore capability <Arrow/></span>
      </Link>;
    })}
  </div>;
}
export function Approach() {
  return <section className="ph-section ph-dark">
    <div className="ph-container">
      <SectionHead label="Our approach" title={<>Good engineering.<br/>Clear partnership.</>} text="We work with your team from early decisions through delivery, keeping the scope, progress and trade-offs visible." />
      <ol className="ph-steps">
        {steps.map((step, i) => <li key={step.title}>
          <span className="ph-step-no">0{i+1}</span><h3>{step.title}</h3><p>{step.description}</p>
        </li>)}
      </ol>
      <Link className="ph-text-link" to="/about">Learn how we work <Arrow/></Link>
    </div>
  </section>;
}
export function CTA({title = "Let’s build something that lasts.", text = "Whether you're planning a new product or improving an existing system, our team can help you find the right starting point."}) {
  return <section className="ph-section ph-cta">
    <div className="ph-container ph-cta-inner">
      <div><p className="ph-eyebrow">Start a conversation</p><h2>{title}</h2><p>{text}</p></div>
      <Link className="ph-button ph-button-light" to={enquiryHref("Project consultation")}>Discuss a project <Arrow/></Link>
    </div>
  </section>;
}
export function EmptyState({ title, text, to, action }) {
  return <div className="ph-empty"><h2>{title}</h2><p>{text}</p>{to && action && <Link className="ph-button ph-button-outline" to={to}>{action}<Arrow/></Link>}</div>;
}
