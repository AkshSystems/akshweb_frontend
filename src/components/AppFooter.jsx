import { Link } from "react-router-dom";
import { Brand, Arrow } from "./premium/Design.jsx";
import { capabilities, serviceHref, enquiryHref } from "../content/capabilities.js";

export function AppFooter() {
  return <footer className="ph-footer">
    <div className="ph-container">
      <div className="ph-footer-grid">
        <div><Brand/><p className="ph-footer-description">AKSH Systems Private Limited<br/>Engineering software, cloud and security solutions for businesses.</p>
          <a className="ph-footer-email" href="mailto:contact@akshsystems.com">contact@akshsystems.com <Arrow diagonal/></a>
        </div>
        <div><h2>Capabilities</h2><ul>{capabilities.map(c => <li key={c.slug}><Link to={serviceHref(c.slug)}>{c.short}</Link></li>)}</ul></div>
        <div><h2>Company</h2><ul><li><Link to="/about">About us</Link></li><li><Link to="/career">Careers</Link></li><li><Link to="/blogs">Insights</Link></li><li><Link to="/contact">Contact</Link></li></ul></div>
        <div><h2>Connect</h2><ul><li><Link to={enquiryHref("Project consultation")}>Discuss a project</Link></li><li><Link to={enquiryHref("Website feedback")}>Leave feedback</Link></li><li><Link to={enquiryHref("Support enquiry")}>Support</Link></li></ul></div>
      </div>
      <div className="ph-footer-base"><p>© {new Date().getFullYear()} AKSH Systems Private Limited.</p><nav aria-label="Legal and administrative links" className="ph-footer-legal"><Link to="/terms-and-conditions">Terms &amp; Conditions</Link><Link to="/policies">Policies</Link><button type="button" onClick={()=>window.dispatchEvent(new Event("aksh:analytics-preferences"))}>Cookie preferences</button><Link to="/admin">Admin access</Link></nav></div>
    </div>
  </footer>;
}
