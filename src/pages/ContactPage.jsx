import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Turnstile,useBotChallenge } from "../components/Turnstile.jsx";
import { api } from "../services/api.js";
import { trackEnquiry } from "../analytics/analytics.js";
import { submitContact, contactSuccessMessage, contactErrorMessage } from "../services/contact.js";
import "./contact.css";

const initialForm = { name: "", email: "", phone: "", subject: "", message: "" };

/** Shown in the company details panel — align with your real business info. */
const COMPANY = {
  phone: "+919128461910",
  phoneHref: "tel:+919128461910",
  email: "contact@akshsystems.com",
  emailHref: "mailto:contact@akshsystems.com",
  locationLines: ["Gopalganj, Bihar", "India"],
};

export default function ContactPage() {
  const challenge=useBotChallenge();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...initialForm, subject: (params.get("subject") || "").slice(0, 200) }));
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting||!challenge.ready) return;
    setSubmitting(true);
    setStatus(null);
    try {
      const saved = await submitContact(api, {...form,turnstileToken:challenge.token});
      trackEnquiry();
      setStatus({ type: "ok", text: contactSuccessMessage(saved) });
      setForm({ ...initialForm, subject: (params.get("subject") || "").slice(0, 200) });
    } catch (err) {
      setStatus({ type: "err", text: contactErrorMessage(err) });
    } finally {
      setSubmitting(false);challenge.reset();
    }
  }

  return (
    <div className="contact-page">
      <header className="contact-hero">
        <div className="contact-hero__inner">
          <p className="contact-hero__label">Aksh Systems</p>
          <h1 className="contact-hero__title">Contact us</h1>
          <p className="contact-hero__lead">
            Have a project in mind? Tell us what you need and our team will help you
            explore the right approach. No complicated brief required.
          </p>
        </div>
      </header>

      <div className="contact-body">
        <div className="contact-layout">
          <section className="contact-panel" aria-labelledby="contact-form-heading">
            <h2 id="contact-form-heading" className="contact-panel__title">
              Tell us about your project
            </h2>

            {status?.type === "ok" && (
              <p className="contact-success" role="status" aria-live="polite">
                {status.text}
              </p>
            )}
            {status?.type === "err" && (
              <p className="contact-error" role="alert">
                {status.text}
              </p>
            )}

            <form method="post" className="contact-form" onSubmit={handleSubmit}>
              <label className="contact-field">
                <span>Name</span>
                <input
                  name="name"
                  required
                  maxLength={120}
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                />
              </label>
              <label className="contact-field">
                <span>Email</span>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
              </label>
              <div className="contact-field-row">
                <label className="contact-field">
                  <span>Phone <span className="contact-field__opt">(optional)</span></span>
                  <input
                    name="phone"
                    type="tel"
                    maxLength={40}
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                  />
                </label>
                <label className="contact-field">
                  <span>Subject <span className="contact-field__opt">(optional)</span></span>
                  <input
                    name="subject"
                    maxLength={200}
                    value={form.subject}
                    onChange={(e) => update("subject", e.target.value)}
                  />
                </label>
              </div>
              <label className="contact-field">
                <span>Message</span>
                <textarea
                  placeholder="What would you like to build or improve? Include your goals, timeline, or questions."
                  name="message"
                  required
                  rows={6}
                  maxLength={10000}
                  value={form.message}
                  onChange={(e) => update("message", e.target.value)}
                />
              </label>
              <p className="ph-form-note">We use your details to respond to your enquiry. Read our <Link to="/policies#privacy" target="_blank" rel="noopener noreferrer" aria-label="Privacy policy (opens in a new tab)">privacy policy</Link> before submitting.</p>
              <Turnstile challenge={challenge} action="contact"/>
              <button type="submit" className="contact-submit" disabled={submitting||!challenge.ready}>
                {submitting ? "Sending…" : "Send message"}
              </button>
            </form>
          </section>

          <aside className="contact-panel" aria-labelledby="contact-details-heading">
            <h2 id="contact-details-heading" className="contact-panel__title">
              Company details
            </h2>
            <address className="contact-details">
              <p className="contact-details__intro">
                <strong>Aksh Systems Private Limited</strong>
              </p>
              <ul className="contact-details__list">
                <li className="contact-details__item">
                  <span className="contact-details__icon" aria-hidden>
                    ☎
                  </span>
                  <div>
                    <p className="contact-details__label">Phone</p>
                    <p className="contact-details__value">
                      <a href={COMPANY.phoneHref}>{COMPANY.phone}</a>
                    </p>
                  </div>
                </li>
                <li className="contact-details__item">
                  <span className="contact-details__icon" aria-hidden>
                    ✉
                  </span>
                  <div>
                    <p className="contact-details__label">Email</p>
                    <p className="contact-details__value">
                      <a href={COMPANY.emailHref}>{COMPANY.email}</a>
                    </p>
                  </div>
                </li>
                <li className="contact-details__item">
                  <span className="contact-details__icon" aria-hidden>
                    📍
                  </span>
                  <div>
                    <p className="contact-details__label">Location</p>
                    <p className="contact-details__value">
                      {COMPANY.locationLines.map((line, i) => (
                        <span key={line}>
                          {i > 0 ? <br /> : null}
                          {line}
                        </span>
                      ))}
                    </p>
                  </div>
                </li>
              </ul>
            </address>
          </aside>
        </div>
      </div>
    </div>
  );
}
