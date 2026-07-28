import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo-white.png";
import { api } from "../services/api.js";

const SOCIAL = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.2rem', height: '1.2rem' }}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "X (Twitter)",
    href: "https://twitter.com/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.2rem', height: '1.2rem' }}>
        <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.2rem', height: '1.2rem' }}>
        <rect x="2" y="3" width="20" height="18" rx="2" ry="2" />
        <path d="M10 8l6 4-6 4V8z" />
      </svg>
    ),
  },
];

export function AppFooter() {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    name: "",
    role: "",
    company: "",
    rating: 5,
    content: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function handleNewsletter(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setNewsletterStatus("Thanks — you are subscribed to our updates.");
    setEmail("");
  }

  async function handleSubmitFeedback(e) {
    e.preventDefault();
    if (!feedbackForm.name.trim() || !feedbackForm.content.trim()) {
      setError("Name and Review are required fields.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.post("testimonials", {
        name: feedbackForm.name.trim(),
        role: feedbackForm.role.trim() || undefined,
        company: feedbackForm.company.trim() || undefined,
        rating: Number(feedbackForm.rating),
        content: feedbackForm.content.trim(),
        featured: true,
      });
      setSuccess(true);
      window.dispatchEvent(new Event('testimonial-submitted'));
      setFeedbackForm({
        name: "",
        role: "",
        company: "",
        rating: 5,
        content: "",
      });
      setTimeout(() => {
        setIsFeedbackOpen(false);
        setSuccess(false);
      }, 2500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || "Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__main">
          {/* Brand Column */}
          <div className="site-footer__brand">
            <Link to="/" className="navbar__logo">
              <img src={logo} alt="Aksh Systems" style={{ height: '60px' }} />
            </Link>
            <p className="site-footer__tagline">
              Architecting resilient digital infrastructures for the next generation of scale.
            </p>
            <div className="site-footer__socials">
              {SOCIAL.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  className="site-footer__social-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="site-footer__heading">Expertise</h3>
            <ul className="site-footer__links">
              <li><Link to="/services" className="site-footer__link">Cloud Architecture</Link></li>
              <li><Link to="/services" className="site-footer__link">AI & ML Solutions</Link></li>
              <li><Link to="/services" className="site-footer__link">Custom Software</Link></li>
              <li><Link to="/services" className="site-footer__link">Cyber Security</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="site-footer__heading">Connect</h3>
            <div className="site-footer__contact">
              <a href="mailto:contact@akshsystems.com" className="site-footer__link">contact@akshsystems.com</a>
              <a href="tel:+910000000000" className="site-footer__link">+91 000 000 0000</a>
              <p className="site-footer__link" style={{ cursor: 'default' }}>Bangalore, India</p>
            </div>
          </div>

          {/* Newsletter Section */}
          <div className="site-footer__newsletter-wrap">
            <h3 className="site-footer__heading">Stay Updated</h3>
            <p className="site-footer__newsletter-text">
              Insights on engineering and technical excellence.
            </p>
            <form className="site-footer__newsletter-form" onSubmit={handleNewsletter}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setNewsletterStatus(null);
                }}
                required
              />
              <button type="submit" className="btn btn--primary">
                Subscribe
              </button>
            </form>
            {newsletterStatus && (
              <p className="site-footer__newsletter-status" style={{ marginTop: '1rem', color: 'var(--color-neon-blue)', fontSize: '0.85rem' }}>
                {newsletterStatus}
              </p>
            )}
          </div>
        </div>

        {/* Legal Footer Bottom */}
        <div className="site-footer__bottom">
          <p className="site-footer__copy">
            © {year} Aksh Systems. All rights reserved.
          </p>
          <div className="site-footer__legal">
            <Link to="/contact" className="site-footer__legal-link">Support</Link>
            <Link to="/career" className="site-footer__legal-link">Careers</Link>
            <button 
              type="button" 
              onClick={() => setIsFeedbackOpen(true)} 
              className="site-footer__legal-link"
            >
              Leave Feedback
            </button>
            <Link to="/admin" className="site-footer__legal-link">Admin Access</Link>
          </div>
        </div>
      </div>

      {isFeedbackOpen && (
        <div className="feedback-modal-backdrop" onClick={() => setIsFeedbackOpen(false)}>
          <div className="feedback-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              type="button" 
              className="feedback-modal__close" 
              onClick={() => setIsFeedbackOpen(false)}
              aria-label="Close feedback dialog"
            >
              ✕
            </button>
            
            {success ? (
              <div className="feedback-form__success">
                <span className="feedback-form__success-icon">✓</span>
                <h3 className="feedback-form__success-title">Feedback Submitted</h3>
                <p className="feedback-form__success-text">
                  Thank you for your feedback! Your review will now display in our Client Stories section.
                </p>
              </div>
            ) : (
              <>
                <h2 className="feedback-modal__title">Share Your Experience</h2>
                <p className="feedback-modal__subtitle">
                  We'd love to hear how partnering with Aksh Systems has impacted your organization.
                </p>
                <form className="feedback-form" onSubmit={handleSubmitFeedback}>
                  <div className="feedback-form__group">
                    <label className="feedback-form__label">Your Name</label>
                    <input 
                      type="text" 
                      className="feedback-form__input"
                      placeholder="e.g. John Doe"
                      value={feedbackForm.name}
                      onChange={(e) => setFeedbackForm({...feedbackForm, name: e.target.value})}
                      required
                    />
                  </div>

                  <div className="feedback-form__row">
                    <div className="feedback-form__group">
                      <label className="feedback-form__label">Role / Designation</label>
                      <input 
                        type="text" 
                        className="feedback-form__input"
                        placeholder="e.g. CTO"
                        value={feedbackForm.role}
                        onChange={(e) => setFeedbackForm({...feedbackForm, role: e.target.value})}
                      />
                    </div>
                    <div className="feedback-form__group">
                      <label className="feedback-form__label">Company Name</label>
                      <input 
                        type="text" 
                        className="feedback-form__input"
                        placeholder="e.g. Acme Inc"
                        value={feedbackForm.company}
                        onChange={(e) => setFeedbackForm({...feedbackForm, company: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="feedback-form__group">
                    <label className="feedback-form__label">Rating</label>
                    <div className="feedback-form__stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`feedback-form__star-btn ${star <= feedbackForm.rating ? 'feedback-form__star-btn--active' : ''}`}
                          onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="feedback-form__group">
                    <label className="feedback-form__label">Your Review</label>
                    <textarea 
                      className="feedback-form__input"
                      style={{ minHeight: '100px', resize: 'vertical' }}
                      placeholder="Tell us about the project and working experience..."
                      value={feedbackForm.content}
                      onChange={(e) => setFeedbackForm({...feedbackForm, content: e.target.value})}
                      required
                    />
                  </div>

                  {error && <p className="feedback-form__error">{error}</p>}

                  <button 
                    type="submit" 
                    className="btn btn--primary" 
                    disabled={submitting}
                    style={{ width: '100%', marginTop: '0.5rem' }}
                  >
                    {submitting ? "Submitting..." : "Submit Feedback"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
