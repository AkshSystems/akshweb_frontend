import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../../services/api.js";

const FALLBACK_TESTIMONIALS = [
  {
    _id: "t1",
    name: "Vikram Malhotra",
    role: "VP of Engineering",
    company: "ApexFin",
    rating: 5,
    content: "Aksh Systems rebuilt our payment routing mesh. We achieved a 40% reduction in edge latency and zero downtime during migration."
  },
  {
    _id: "t2",
    name: "Sarah Jenkins",
    role: "Chief Technology Officer",
    company: "CloudCore Systems",
    rating: 5,
    content: "The engineering team at Aksh is world-class. Their custom microservices infrastructure scales flawlessly, handling millions of requests with absolute precision."
  },
  {
    _id: "t3",
    name: "Rohan Kapoor",
    role: "Infrastructure Lead",
    company: "Zeta Commerce",
    rating: 5,
    content: "We replaced our complex orchestration nodes with Aksh's edge-native solution. Absolute reliability, instant deployments, and unmatched support."
  }
];

export function TestimonialsSection() {
  const [items, setItems] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    let cancelled = false;

    const fetchTestimonials = () => {
      api
        .get("testimonials")
        .then((res) => {
          const list = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
          if (!cancelled) {
            setItems(list.length > 0 ? list : FALLBACK_TESTIMONIALS);
            setCurrentIndex(0); // Reset position to show the newest item first
          }
        })
        .catch(() => {
          if (!cancelled) {
            setItems(FALLBACK_TESTIMONIALS);
            setCurrentIndex(0);
          }
        });
    };

    fetchTestimonials();

    window.addEventListener('testimonial-submitted', fetchTestimonials);

    return () => {
      cancelled = true;
      window.removeEventListener('testimonial-submitted', fetchTestimonials);
    };
  }, []);

  // Update visible columns based on viewport size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setVisibleCount(1);
      } else if (window.innerWidth <= 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle slide bounds safely
  useEffect(() => {
    if (!items) return;
    const maxIndex = Math.max(0, items.length - visibleCount);
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [visibleCount, items, currentIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (!items) return;
    setCurrentIndex((prev) => Math.min(items.length - visibleCount, prev + 1));
  };

  if (items === null) return (
    <div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary)' }}>
      <p style={{ color: 'var(--text-muted)' }}>Crafting client stories...</p>
    </div>
  );

  return (
    <section 
      className="section-padding relative overflow-hidden" 
      aria-labelledby="home-testimonials-heading"
      style={{ backgroundColor: 'var(--color-primary)' }}
    >
      <div className="container relative z-10">
        <header className="testimonials-header" style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-end', 
          marginBottom: '3rem',
          flexWrap: 'wrap',
          gap: '2rem'
        }}>
          <div style={{ textAlign: 'left' }}>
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
              Testimonials
            </span>
            <h2 id="home-testimonials-heading" className="hero-heading" style={{ color: '#fff', fontSize: '3.5rem', marginTop: 0, marginBottom: '0.5rem' }}>
              Client <span className="text-gradient-red">Stories</span>
            </h2>
            <p className="section-subtitle" style={{ color: 'var(--text-muted)', margin: 0 }}>
              Reliability and technical innovation, as told by our global partners.
            </p>
          </div>

          {/* Carousel Navigation Buttons */}
          {items.length > visibleCount && (
            <div className="testimonials-nav-buttons" style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="button"
                className="btn btn--ghost"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                style={{ 
                  padding: 0, 
                  borderRadius: '50%', 
                  width: '52px', 
                  height: '52px', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.25rem',
                  lineHeight: 1,
                  opacity: currentIndex === 0 ? 0.35 : 1,
                  cursor: currentIndex === 0 ? 'not-allowed' : 'pointer'
                }}
                aria-label="Previous testimonials"
              >
                ←
              </button>
              <button 
                type="button"
                className="btn btn--ghost"
                onClick={handleNext}
                disabled={currentIndex >= items.length - visibleCount}
                style={{ 
                  padding: 0, 
                  borderRadius: '50%', 
                  width: '52px', 
                  height: '52px', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.25rem',
                  lineHeight: 1,
                  opacity: currentIndex >= items.length - visibleCount ? 0.35 : 1,
                  cursor: currentIndex >= items.length - visibleCount ? 'not-allowed' : 'pointer'
                }}
                aria-label="Next testimonials"
              >
                →
              </button>
            </div>
          )}
        </header>

        <div className="testimonials-carousel-wrapper">
          <ul 
            className="testimonials-carousel-track"
            style={{ '--slide-index': currentIndex }}
          >
            {items.map((item, index) => (
              <motion.li
                key={item._id}
                className="testimonial-card-standard"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                viewport={{ once: true }}
              >
                <div className="testimonial-card-standard__stars" aria-label={`Rating: ${item.rating} out of 5 stars`}>
                  {"★".repeat(item.rating || 5)}
                </div>
                <blockquote className="testimonial-card-standard__content">
                  "{item.content}"
                </blockquote>
                <div className="testimonial-card-standard__footer">
                  <cite className="testimonial-card-standard__name" style={{ fontStyle: 'normal' }}>
                    {item.name}
                  </cite>
                  <span className="testimonial-card-standard__role">
                    {item.role}{item.company && ` · ${item.company}`}
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Background radial gradient */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100vw',
        height: '100vw',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.015) 0%, transparent 60%)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
    </section>
  );
}
