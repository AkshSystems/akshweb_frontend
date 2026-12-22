import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";
import "./services.css";

const DEFAULT_SERVICES = [
  {
    id: "default-custom-software",
    title: "Custom Software Development",
    description:
      "Tailored applications and internal tools built around your workflows, integrations, and compliance needs—from discovery through deployment and handover.",
  },
  {
    id: "default-application-development",
    title: "Application Development",
    description:
      "End-to-end delivery of web and mobile experiences with a focus on performance, accessibility, maintainability, and a roadmap you can actually execute.",
  },
  {
    id: "default-cloud-services",
    title: "Cloud Services",
    description:
      "Cloud architecture, migrations, cost-aware scaling, and operational hygiene so your platforms stay reliable, observable, and ready to grow.",
  },
  {
    id: "default-ai",
    title: "AI-Driven Technologies",
    description:
      "Practical use of models and automation—grounded in your data governance—with clear evaluation, safety boundaries, and human-in-the-loop where it matters.",
  },
  {
    id: "default-security",
    title: "Cyber Security",
    description:
      "Secure design reviews, hardening, identity and access patterns, and incident-minded engineering so risk is reduced without blocking delivery.",
  },
];

function normalizeApiService(s) {
  return {
    id: s._id || s.id || s.slug || s.title,
    title: s.title,
    description: s.description || s.summary || "",
    fromApi: true,
  };
}

export default function ServicesPage() {
  const [apiItems, setApiItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .get("/services")
      .then((res) => {
        const raw = Array.isArray(res.data) ? res.data : [];
        const active = raw.filter((s) => s.isActive !== false);
        if (!cancelled) {
          setApiItems(active);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiItems([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const displayItems =
    apiItems.length > 0
      ? apiItems.map(normalizeApiService)
      : DEFAULT_SERVICES;

  return (
    <div className="services-page">
      <header className="services-hero">
        <div className="services-hero__inner">
          <p className="services-hero__label">Aksh Systems</p>
          <h1 className="services-hero__title">Solutions built for your business</h1>
          <p className="services-hero__lead">
            Whether you need a new website, a custom business application, or a reliable cloud foundation, we can help you plan and build it.
          </p>
        </div>
      </header>

      <div className="services-body">
        {loading && (
          <ul className="services-grid">
            {[1, 2, 3, 4, 5].map((i) => (
              <li key={i}>
                <div className="services-skeleton" aria-hidden />
              </li>
            ))}
          </ul>
        )}

        {!loading && (
          <ul className="services-grid">
            {displayItems.map((item) => (
              <li key={item.id}>
                <article className="service-card">
                  <h3 className="service-card__title">{item.title}</h3>
                  <p className="service-card__desc">{item.description}</p>
                  <Link to={`/contact?subject=${encodeURIComponent(`Enquiry: ${item.title}`)}`} className="link">Discuss this service →</Link>
                </article>
              </li>
            ))}
          </ul>
        )}

        <p className="services-cta">
          <Link to="/contact" className="link">
            Discuss a project →
          </Link>
        </p>
      </div>
    </div>
  );
}
