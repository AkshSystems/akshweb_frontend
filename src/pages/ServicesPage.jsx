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
    id: s._id,
    title: s.title,
    description: s.description || s.summary || "",
    fromApi: true,
  };
}

export default function ServicesPage() {
  const [apiItems, setApiItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setBanner(null);

    api
      .get("/services")
      .then((res) => {
        const raw = Array.isArray(res.data) ? res.data : [];
        const active = raw.filter((s) => s.isActive !== false);
        if (!cancelled) {
          setApiItems(active);
          setBanner(null);
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setApiItems([]);
        const status = e.response?.status;
        if (status === 401) {
          setBanner({
            type: "info",
            text: "Showing our standard offerings below. Sign in via Admin to load your live service catalog from the API.",
          });
        } else if (!e.response) {
          setBanner({
            type: "error",
            text: "Network error. Showing default services below.",
          });
        } else {
          setBanner({
            type: "error",
            text:
              e.response?.data?.error ||
              e.message ||
              "Could not reach the server. Showing default services below.",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const fromApi = apiItems.length > 0;
  const displayItems = fromApi
    ? apiItems.map(normalizeApiService)
    : DEFAULT_SERVICES.map((d) => ({ ...d, fromApi: false }));

  return (
    <div className="services-page">
      <header className="services-hero">
        <div className="services-hero__inner">
          <p className="services-hero__label">Aksh Systems</p>
          <h1 className="services-hero__title">Services</h1>
          <p className="services-hero__lead">
            Engineering, cloud, and security capabilities aligned to how your
            organization ships software and serves customers.
          </p>
        </div>
      </header>

      <div className="services-body">
        {banner && (
          <p
            className={`services-banner services-banner--${banner.type === "info" ? "info" : "error"}`}
            role="status"
          >
            {banner.text}
          </p>
        )}

        {fromApi && (
          <p className="services-banner services-banner--info" role="status">
            Service list synced from your catalog (active entries only).
          </p>
        )}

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
                  {item.fromApi === false && (
                    <p className="service-card__badge">Core offering</p>
                  )}
                  <h3 className="service-card__title">{item.title}</h3>
                  <p className="service-card__desc">{item.description}</p>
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
