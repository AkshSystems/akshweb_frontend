import { Link } from "react-router-dom";
import "./about.css";

const CORE_VALUES = [
  {
    name: "Integrity",
    desc: "We are direct about trade-offs, timelines, and risk—so clients can decide with clear information.",
  },
  {
    name: "Craft",
    desc: "We care about maintainable code, thoughtful UX, and systems that teams can operate with confidence.",
  },
  {
    name: "Partnership",
    desc: "We work alongside your people, share context, and leave you stronger—not dependent on heroics.",
  },
  {
    name: "Security & privacy",
    desc: "We treat data and access controls as first-class concerns across design, build, and operations.",
  },
  {
    name: "Continuous learning",
    desc: "We invest in skills and tooling so our recommendations stay relevant as technology and threats evolve.",
  },
  {
    name: "Impact",
    desc: "We measure success by outcomes for users and the business—not vanity deliverables or busywork.",
  },
];

export default function AboutPage() {
  return (
    <article className="about-page">
      <header className="about-hero">
        <div className="about-hero__inner">
          <p className="about-hero__label">Aksh Systems</p>
          <h1 className="about-hero__title">About us</h1>
          <p className="about-hero__lead">
            We are a software and integration partner focused on clarity, reliability,
            and long-term value for organizations that cannot afford fragile tech.
          </p>
        </div>
      </header>

      <div className="about-body">
        <div className="about-body__inner">
          <section className="about-section" aria-labelledby="about-overview">
            <p className="about-section__title" id="about-overview">
              Company overview
            </p>
            <h2 className="about-section__heading">
              Engineering partner for serious workloads
            </h2>
            <p className="about-prose">
              <strong>Aksh Systems Private Limited</strong> helps companies design,
              build, and evolve digital products and internal platforms. We combine
              product thinking with strong engineering discipline—whether you are
              shipping a customer-facing experience, modernizing legacy systems, or
              connecting services through APIs and automation.
            </p>
            <p className="about-prose">
              Our teams work in close loops with stakeholders: short feedback cycles,
              visible progress, and documentation that survives handoffs. We are
              comfortable operating in regulated and security-conscious environments
              and align our delivery practices with your governance needs.
            </p>
          </section>

          <section className="about-section" aria-labelledby="about-mission">
            <p className="about-section__title" id="about-mission">
              Mission &amp; vision
            </p>
            <h2 className="about-section__heading">Why we exist—and where we are headed</h2>
            <div className="about-mv">
              <div className="about-mv-card">
                <p className="about-mv-card__label">Mission</p>
                <h3 className="about-mv-card__title">Make dependable software the default</h3>
                <p className="about-mv-card__text">
                  We exist to reduce uncertainty in technology delivery: clearer scope,
                  honest estimates, tested releases, and systems that teams can extend
                  without fear. Every engagement should leave our clients more capable,
                  not more dependent.
                </p>
              </div>
              <div className="about-mv-card">
                <p className="about-mv-card__label">Vision</p>
                <h3 className="about-mv-card__title">Trusted partner across the product lifecycle</h3>
                <p className="about-mv-card__text">
                  We aim to be the partner organizations call first when strategy turns
                  into software—from discovery and architecture through scale,
                  observability, and continuous improvement—across industries and
                  geographies.
                </p>
              </div>
            </div>
          </section>

          <section className="about-section" aria-labelledby="about-values">
            <p className="about-section__title" id="about-values">
              Core values
            </p>
            <h2 className="about-section__heading">How we work, every day</h2>
            <p className="about-prose about-prose--after">
              These principles guide hiring, delivery, and how we show up with clients
              and each other.
            </p>
            <ul className="about-values">
              {CORE_VALUES.map((v) => (
                <li key={v.name} className="about-value">
                  <h3 className="about-value__name">{v.name}</h3>
                  <p className="about-value__desc">{v.desc}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="about-section" aria-labelledby="about-policies">
            <p className="about-section__title" id="about-policies">
              Policies
            </p>
            <h2 className="about-section__heading">Standards you can expect from us</h2>
            <p className="about-prose about-prose--after">
              Summaries below reflect how we operate; formal agreements and statutory
              requirements take precedence where applicable.
            </p>
            <div className="about-policies">
              <details className="about-policy">
                <summary>Code of conduct &amp; workplace respect</summary>
                <div className="about-policy__body">
                  We are committed to a professional environment free of harassment,
                  discrimination, and retaliation. We expect courtesy, constructive
                  feedback, and accountability from everyone who represents Aksh
                  Systems—employees, contractors, and partners.
                </div>
              </details>
              <details className="about-policy">
                <summary>Confidentiality &amp; data handling</summary>
                <div className="about-policy__body">
                  Client information, credentials, and business context are handled under
                  strict need-to-know access. We use secure channels for sensitive
                  material, align with agreed retention periods, and support your data
                  processing and audit requirements as defined in contracts.
                </div>
              </details>
              <details className="about-policy">
                <summary>Quality, testing &amp; delivery</summary>
                <div className="about-policy__body">
                  We define acceptance criteria with you, automate testing where it
                  pays off, and release in controlled steps with rollback paths when
                  appropriate. Incidents are communicated promptly with impact and
                  mitigation plans.
                </div>
              </details>
              <details className="about-policy">
                <summary>Privacy &amp; cookies (web presence)</summary>
                <div className="about-policy__body">
                  Our marketing and corporate sites collect only what is needed to run
                  the service and improve content. Where we use analytics or
                  communications tools, we aim for minimal data and transparent
                  controls. Contact us for detailed privacy notices or DPA terms.
                </div>
              </details>
              <details className="about-policy">
                <summary>Equal opportunity &amp; hiring</summary>
                <div className="about-policy__body">
                  Hiring and promotion are based on skills, experience, and role fit. We
                  welcome applicants from diverse backgrounds and provide reasonable
                  accommodations for interviews and employment where we can.
                </div>
              </details>
              <details className="about-policy">
                <summary>Vendor &amp; subcontractor standards</summary>
                <div className="about-policy__body">
                  Third parties who access client environments or data are vetted for
                  security posture and contractual obligations. We remain accountable
                  to our clients for work performed on our behalf.
                </div>
              </details>
            </div>
          </section>

          <p className="about-footnote">
            Questions about how we work or a specific engagement?{" "}
            <Link to="/contact">Contact us</Link> — we will respond as soon as we can.
          </p>
        </div>
      </div>
    </article>
  );
}
