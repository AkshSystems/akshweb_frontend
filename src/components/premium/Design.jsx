import { Link } from "react-router-dom";
import logo from "../../assets/logo-white1.png";
import CodeRounded from "@mui/icons-material/CodeRounded";
import LanguageRounded from "@mui/icons-material/LanguageRounded";
import PhoneIphoneRounded from "@mui/icons-material/PhoneIphoneRounded";
import CloudOutlined from "@mui/icons-material/CloudOutlined";
import SecurityRounded from "@mui/icons-material/SecurityRounded";
import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import ArrowOutwardRounded from "@mui/icons-material/ArrowOutwardRounded";
import { capabilities, serviceHref, enquiryHref, steps } from "../../content/capabilities.js";

export function Brand() {
  return (
    <Link to="/" className="ph-brand" aria-label="AKSH Systems home">
      <img src={logo} alt="" width="38" height="38" />
      <span><strong>AKSH</strong> SYSTEMS</span>
    </Link>
  );
}
export function Arrow({ diagonal = false }) {
  const Icon = diagonal ? ArrowOutwardRounded : ArrowForwardRounded;
  return <Icon aria-hidden="true" className="ph-arrow" fontSize="small" />;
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
const serviceIcons = [CodeRounded, LanguageRounded, PhoneIphoneRounded, CloudOutlined, SecurityRounded, AutoAwesomeOutlined];
export function ServiceCards({ items = capabilities }) {
  return <div className="ph-service-grid">
    {items.map(item => {
      const Icon = serviceIcons[capabilities.findIndex(c => c.slug === item.slug)] || CodeRounded;
      return <Link className="ph-service-card" key={item.slug} to={serviceHref(item.slug)}>
        <div className="ph-service-top"><span className="ph-service-icon"><Icon aria-hidden="true"/></span><Arrow diagonal/></div>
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
