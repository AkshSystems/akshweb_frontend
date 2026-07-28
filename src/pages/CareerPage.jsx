import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";
import "./career.css";

function JobListItem({ job }) {
  const shortId = job._id?.slice(-6).toUpperCase();

  return (
    <Link to={`/career/${job._id}`} className="job-item">
      <div className="job-item__grid">
        <div className="job-item__title">{job.title}</div>
        <div className="job-item__meta">
          <span className="job-item__id">ID: #{shortId}</span>
          <span className="job-item__exp">Exp: {job.experienceRequired || 'Not specified'}</span>
        </div>
        <p className="job-item__desc">
          {job.shortDescription || "Join our team to work on cutting-edge systems and architect the next generation of scale."}
        </p>
        <div className="job-item__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 8h8M8 4l4 4-4 4"/>
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default function CareerPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get("/jobs", { params: { open: "true" } })
      .then((res) => {
        if (!cancelled) {
          setJobs(Array.isArray(res.data) ? res.data : []);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setJobs([]);
          setError(e.response?.data?.error || e.message || "Failed to load positions");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <main className="career-page">
      <header className="career-hero">
        <p className="career-hero__label">Career Hub</p>
        <h1 className="career-hero__title">Build the Future <br/>With Us</h1>
        <p className="career-hero__lead">
          Aksh Systems is seeking driven individuals to help us architect the next generation of resilient digital solutions.
        </p>
      </header>

      <div className="career-body">
        {loading && (
          <div className="career-empty">
            <p className="muted">Scanning for openings...</p>
          </div>
        )}

        {error && (
          <p className="career-error" role="alert">{error}</p>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="career-empty">
            <h2 className="career-empty__title">Orbit Currently Full</h2>
            <p className="career-empty__text">
              We&apos;re not currently hiring, but our engine is always running. <br/>
              Check back soon for new openings.
            </p>
            <Link to="/contact" className="btn btn--neon">
              Speculative Application
            </Link>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="career-list">
            {jobs.map((job) => (
              <JobListItem key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
