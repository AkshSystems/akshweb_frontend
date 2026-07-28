import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api.js";
import "./career.css";

const EMPLOYMENT_LABELS = {
  "full-time": "Full-Time",
  "part-time": "Part-Time",
  contract: "Contract",
  internship: "Internship",
};

export default function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Application form states
  const [isApplying, setIsApplying] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", resumeUrl: "", coverLetter: "" });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleApplySubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      await api.post("/applications", {
        jobId: job._id,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        resumeUrl: form.resumeUrl.trim(),
        coverLetter: form.coverLetter.trim() || undefined
      });

      setStatus({ type: "success", text: "Application submitted successfully! Our talent acquisition team will review your application." });
      setForm({ name: "", email: "", phone: "", resumeUrl: "", coverLetter: "" });
      setTimeout(() => {
        setIsApplying(false);
        setStatus(null);
      }, 3000);
    } catch (err) {
      const msg = err.response?.data?.error || 
                  err.response?.data?.details?.[0]?.msg || 
                  err.message || 
                  "Failed to submit application. Please try again.";
      setStatus({ type: "error", text: msg });
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then((res) => {
        if (!cancelled) { setJob(res.data); setError(null); }
      })
      .catch((e) => {
        if (!cancelled) {
          setJob(null);
          const status = e.response?.status;
          if (status === 404) setError("This position could not be found.");
          else setError(e.response?.data?.error || e.message || "Failed to load job");
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="job-detail-page">
        <div className="jd-hero">
          <div className="jd-hero__inner">
            <div style={{ height: '1rem', width: '8rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '1rem' }} />
            <div style={{ height: '3.5rem', width: '70%', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-detail-page">
        <div className="jd-main-layout">
          <div className="career-error">
            <h2>Position Unavailable</h2>
            <p>{error || "This job listing is no longer public."}</p>
            <Link to="/career" className="jd-back" style={{ marginTop: '2rem' }}>← Back to Careers</Link>
          </div>
        </div>
      </div>
    );
  }

  const type = EMPLOYMENT_LABELS[job.employmentType] || job.employmentType;
  const shortId = job._id?.slice(-6).toUpperCase();

  return (
    <div className="job-detail-page">
      <header className="jd-hero">
        <div className="jd-hero__inner">
          <Link to="/career" className="jd-back">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '1rem' }}>
              <path d="M11 4L7 8l4 4"/>
            </svg>
            All Openings
          </Link>
          
          <div className="jd-hero__badges">
            {type && <span className="jc__badge jc__badge--type">{type}</span>}
            {job.department && (
              <span className="jc__badge jc__badge--dept">{job.department}</span>
            )}
            <span className="jc__badge jc__badge--id">ID: #{shortId}</span>
          </div>
          
          <h1 className="jd-hero__title">{job.title}</h1>
        </div>
      </header>

      <div className="jd-main-layout">
        <div className="jd-content">
          <section className="jd-section">
            <h2 className="jd-section__title">Role Overview</h2>
            <div className="jd-prose">{job.description}</div>
          </section>

          {job.requirements && job.requirements.length > 0 && (
            <section className="jd-section">
              <h2 className="jd-section__title">Key Responsibilities / Requirements</h2>
              <ul className="jd-requirements">
                {job.requirements.map((req, i) => (
                  <li key={i} className="jd-requirements__item">
                    <span className="jd-requirements__dot" aria-hidden />
                    {req}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="jd-sidebar">
          <div className="jd-summary-card">
            <div className="jd-summary-list">
              <div className="jd-summary-item">
                <span className="jd-summary-label">Location</span>
                <span className="jd-summary-value">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M8 1.5a4.5 4.5 0 0 1 4.5 4.5c0 3.5-4.5 8.5-4.5 8.5S3.5 9.5 3.5 6A4.5 4.5 0 0 1 8 1.5Z"/>
                    <circle cx="8" cy="6" r="1.5"/>
                  </svg>
                  {job.location || 'Remote'}
                </span>
              </div>

              <div className="jd-summary-item">
                <span className="jd-summary-label">Experience</span>
                <span className="jd-summary-value">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="1.5" y="4.5" width="13" height="9" rx="1.5"/>
                    <path d="M5.5 4.5V3a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5"/>
                  </svg>
                  {job.experienceRequired || 'All levels'}
                </span>
              </div>

              {job.salaryRange && (
                <div className="jd-summary-item">
                  <span className="jd-summary-label">Annual Salary</span>
                  <span className="jd-summary-value">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="8" cy="8" r="6.5"/>
                      <path d="M8 4.5v7M6 6.5c0-.83.67-1.5 2-1.5s2 .67 2 1.5"/>
                    </svg>
                    {job.salaryRange}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="jd-apply-btn"
              onClick={() => setIsApplying(true)}
            >
              Apply Now
              <span className="btn--icon">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8h10M9 4l4 4-4 4"/>
                </svg>
              </span>
            </button>
          </div>
        </aside>
      </div>

      {isApplying && (
        <div className="app-modal-backdrop" onClick={() => setIsApplying(false)}>
          <div className="app-modal" onClick={(e) => e.stopPropagation()}>
            <button className="app-modal__close" onClick={() => setIsApplying(false)} aria-label="Close modal">×</button>
            <h2 className="app-modal__title">Apply for this Role</h2>
            <p className="app-modal__subtitle">Position: <strong>{job.title}</strong></p>

            {status && (
              <div className={`app-status app-status--${status.type}`} style={{ marginBottom: "1.5rem" }}>
                {status.text}
              </div>
            )}

            <form className="app-form" onSubmit={handleApplySubmit}>
              <label className="app-field">
                <span>Full Name *</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </label>

              <label className="app-field">
                <span>Email Address *</span>
                <input
                  type="email"
                  required
                  maxLength={254}
                  placeholder="jane.doe@example.com"
                  value={form.email}
                  onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
                />
              </label>

              <label className="app-field">
                <span>Phone Number <span className="app-field__opt">(optional)</span></span>
                <input
                  type="tel"
                  maxLength={40}
                  placeholder="+1 (555) 019-2834"
                  value={form.phone}
                  onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                />
              </label>

              <label className="app-field">
                <span>Resume URL *</span>
                <input
                  type="url"
                  required
                  maxLength={2000}
                  placeholder="https://github.com/username or Drive link to PDF"
                  value={form.resumeUrl}
                  onChange={(e) => setForm(f => ({ ...f, resumeUrl: e.target.value }))}
                />
              </label>

              <label className="app-field">
                <span>Cover Letter / Message <span className="app-field__opt">(optional)</span></span>
                <textarea
                  rows={4}
                  maxLength={10000}
                  placeholder="Tell us why you are a great fit for this role..."
                  value={form.coverLetter}
                  onChange={(e) => setForm(f => ({ ...f, coverLetter: e.target.value }))}
                />
              </label>

              <div className="app-actions">
                <button type="button" className="app-btn-cancel" onClick={() => setIsApplying(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="app-btn-submit" disabled={submitting || (status && status.type === "success")}>
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
