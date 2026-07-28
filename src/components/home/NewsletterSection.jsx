import { Link } from "react-router-dom";

export function NewsletterSection() {
  return (
    <section className="home-newsletter section-padding mesh-bg" aria-labelledby="home-cta-heading">
      <div className="container text-center">
        <h2 id="home-cta-heading" className="section-title">
          Ready to transform your <br/> digital presence?
        </h2>
        <p className="section-subtitle">
          Whether you have a specific project in mind or just want to explore possibilities, 
          we are here to help you innovate and grow.
        </p>
        <Link to="/contact" className="btn btn--primary" style={{ paddingLeft: "3rem", paddingRight: "3rem" }}>
          Get Started
        </Link>
      </div>
    </section>
  );
}
