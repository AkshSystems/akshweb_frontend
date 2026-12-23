import { Link } from "react-router-dom";
import logo from "../assets/logo-white.png";

export function AppFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link to="/" className="navbar__logo">
              <img src={logo} alt="Aksh Systems" style={{ height: "60px" }} />
            </Link>
            <p className="site-footer__tagline">
              Software, cloud and security solutions for businesses.
            </p>
          </div>

          <div>
            <h3 className="site-footer__heading">Company</h3>
            <ul className="site-footer__links">
              <li><Link to="/about" className="site-footer__link">About us</Link></li>
              <li><Link to="/services" className="site-footer__link">Our services</Link></li>
              <li><Link to="/career" className="site-footer__link">Careers</Link></li>
              <li><Link to="/blogs" className="site-footer__link">Insights</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="site-footer__heading">Connect</h3>
            <div className="site-footer__contact">
              <a href="mailto:contact@akshsystems.com" className="site-footer__link">contact@akshsystems.com</a>
              <Link to="/contact" className="site-footer__link">Company details</Link>
            </div>
          </div>

          <div className="site-footer__newsletter-wrap">
            <h3 className="site-footer__heading">Share your feedback</h3>
            <p className="site-footer__newsletter-text">
              Tell us about your experience or ask us a question.
            </p>
            <Link to="/contact?subject=Website%20feedback" className="btn btn--primary">
              Contact our team
            </Link>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__copy">
            © {new Date().getFullYear()} Aksh Systems. All rights reserved.
          </p>
          <div className="site-footer__legal">
            <Link to="/contact" className="site-footer__legal-link">Support</Link>
            <Link to="/career" className="site-footer__legal-link">Careers</Link>
            <Link to="/contact?subject=Website%20feedback" className="site-footer__legal-link">Leave feedback</Link>
            <Link to="/admin" className="site-footer__legal-link">Admin access</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
