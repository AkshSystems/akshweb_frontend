import { motion } from 'framer-motion';

const PILLARS = [
  {
    step: "01",
    phase: "DISCOVER",
    title: "Discover & Align",
    text: "We deep-dive into your domains, workflows, and constraints. Together, we establish clarity on requirements and construct a technical execution plan.",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    )
  },
  {
    step: "02",
    phase: "ARCHITECT",
    title: "Design & Architect",
    text: "We specify cloud-native, secure architectures tailored to your load. We select the right database patterns and interfaces to prevent technical debt.",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
        <line x1="9" y1="3" x2="9" y2="21" />
        <line x1="15" y1="3" x2="15" y2="21" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="3" y1="15" x2="21" y2="15" />
      </svg>
    )
  },
  {
    step: "03",
    phase: "BUILD",
    title: "Iterate & Deploy",
    text: "With automated test suites, CI/CD, and peer-reviewed increments, we deliver robust software and integrations that are fully observable from day one.",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    )
  },
  {
    step: "04",
    phase: "EVOLVE",
    title: "Optimize & Scale",
    text: "We stick around to monitor workloads, refine query latency, optimize cloud cost, and execute zero-downtime upgrades so you stay ahead.",
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    )
  }
];

export function WhatWeDoSection() {
  return (
    <section 
      className="section-padding relative overflow-hidden" 
      aria-labelledby="home-what-heading"
      style={{ background: 'var(--color-primary)' }}
    >
      <div className="container relative z-10">
        <header className="text-center" style={{ marginBottom: "5rem" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <span style={{
              fontSize: '0.85rem',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.25em',
              color: 'var(--color-accent)',
              fontFamily: 'var(--font-mono)',
              display: 'block',
              marginBottom: '0.75rem'
            }}>
              Methodology
            </span>
            <h2 id="home-what-heading" className="hero-heading" style={{ color: 'white', fontSize: '3.5rem', marginTop: 0 }}>
              Our <span className="text-gradient-red">Approach</span>
            </h2>
            <p className="section-subtitle" style={{ color: 'var(--text-muted)', maxWidth: '650px', margin: '0 auto' }}>
              Aksh Systems partners with organizations that need thoughtful engineering,
              honest timelines, and systems that still make sense years from now.
            </p>
          </motion.div>
        </header>

        <ul className="home-pillars">
          {PILLARS.map((p, index) => (
            <motion.li 
              key={p.title} 
              className="home-pillar-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.12 }}
              viewport={{ once: true }}
            >
              <div className="home-pillar-card__step">
                {p.step} / {p.phase}
              </div>
              <div className="home-pillar-card__icon-wrapper">
                {p.icon}
              </div>
              <h3 className="home-pillar-card__title">{p.title}</h3>
              <p className="home-pillar-card__text">{p.text}</p>
            </motion.li>
          ))}
        </ul>
      </div>

      {/* Decorative Grid Background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,45,45,0.015) 1px, transparent 0)',
        backgroundSize: '48px 48px',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Background Glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '-15%',
        width: '45vw',
        height: '45vw',
        background: 'radial-gradient(circle, rgba(107, 33, 168, 0.03) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
    </section>
  );
}
