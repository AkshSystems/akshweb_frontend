import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from "react-router-dom";
import { AnimatedCounter } from './AnimatedCounter.jsx';

const STATS = [
  { value: 99.99, suffix: "%", label: "Platform Uptime" },
  { value: 45, suffix: "M+", label: "Daily API Requests" },
  { value: 150, suffix: "+", label: "Core Deployments" },
  { value: 4, suffix: "ms", label: "Edge Latency" }
];

export function AboutSection() {
  const containerRef = useRef(null);

  return (
    <section 
      ref={containerRef} 
      className="section-padding relative overflow-hidden"
      id="about-stats"
      style={{ 
        minHeight: '80vh',
        background: 'var(--color-primary)',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        <div className="about-split">
          
          {/* Left Side: Content */}
          <div className="about-content">
            <motion.header 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              style={{ marginBottom: '2.5rem' }}
            >
              {/* Red Horizontal Rule */}
              <div className="red-rule" aria-hidden="true" />
              
              <span style={{ 
                fontSize: '0.85rem', 
                fontWeight: 700, 
                textTransform: 'uppercase', 
                letterSpacing: '0.25em',
                color: 'var(--color-accent)',
                display: 'block',
                marginBottom: '1rem',
                fontFamily: 'var(--font-mono)'
              }}>
                Our DNA
              </span>
              <h2 className="hero-heading" style={{ fontSize: '3.25rem', marginBottom: '1.5rem', lineHeight: 1.15 }}>
                Engineering <span className="text-gradient-red">Longevity</span>
              </h2>
              <p className="section-subtitle" style={{ margin: 0, maxWidth: '100%', color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.75 }}>
                We bridge the gap between visionary ideas and enterprise-grade reality. 
                Aksh Systems partners with organizations that require thoughtful engineering, 
                absolute security compliance, and robust technical infrastructure built to survive the test of time.
              </p>
            </motion.header>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Link to="/about" className="btn btn--ghost">
                More About Us
              </Link>
            </motion.div>
          </div>

          {/* Right Side: Stats Counters */}
          <div className="about-stats-grid">
            <div className="stats-grid">
              {STATS.map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  className="stat-card"
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <h3 className="stat-number">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </h3>
                  <p className="stat-label">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Decorative Grid Background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,45,45,0.02) 1px, transparent 0)',
        backgroundSize: '48px 48px',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Background Glow */}
      <div style={{
        position: 'absolute',
        top: '50%',
        right: '-10%',
        width: '40vw',
        height: '40vw',
        background: 'radial-gradient(circle, rgba(255, 45, 45, 0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
    </section>
  );
}
