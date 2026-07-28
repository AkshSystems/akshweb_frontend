import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../../services/api.js";
import { blogShortDescription } from "../../utils/blogExcerpt.js";

const FALLBACK_BLOGS = [
  {
    _id: "fb1",
    title: "Architecting Edge-Native API Gateways",
    author: "Amit Sharma",
    createdAt: "2026-05-15T00:00:00.000Z",
    coverImageUrl: "",
    content: "API performance is the core of user retention. In this guide, we dive into how to build edge-native, zero-cold-start API gateways running on distributed serverless nodes."
  },
  {
    _id: "fb2",
    title: "Zero-Downtime Database Migration Patterns",
    author: "Deepak Patel",
    createdAt: "2026-05-02T00:00:00.000Z",
    coverImageUrl: "",
    content: "Migrating enterprise transactional databases at scale requires careful planning. We detail the shadow-write and dual-read patterns used at Aksh Systems to guarantee zero customer disruptions."
  },
  {
    _id: "fb3",
    title: "Neural Network Optimization at the Edge",
    author: "Priya Nair",
    createdAt: "2026-04-20T00:00:00.000Z",
    coverImageUrl: "",
    content: "Deploying deep learning models to resource-constrained IoT devices is challenging. We explore how model pruning and quantization techniques make millisecond edge inferences possible."
  }
];

function BlogCard({ post, index }) {
  const desc = blogShortDescription(post) || post.content;
  
  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      viewport={{ once: true }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      style={{ listStyle: 'none' }}
    >
      <Link to={`/blogs/${post._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <article className="glass-card" style={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden',
          borderRadius: '16px',
          background: 'var(--bg-soft)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
          transition: 'border-color 0.3s ease'
        }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255, 45, 45, 0.3)'}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
        >
          <div style={{ height: '200px', width: '100%', overflow: 'hidden', position: 'relative' }}>
            {post.coverImageUrl ? (
              <img
                src={post.coverImageUrl}
                alt={post.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ 
                width: '100%', 
                height: '100%', 
                background: 'linear-gradient(135deg, #FF2D2D 0%, #6B21A8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '2.5rem',
                fontWeight: 800
              }}>
                {post.title?.charAt(0) || 'A'}
              </div>
            )}
          </div>
          <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: 600, 
              color: 'var(--color-accent)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.1em', 
              marginBottom: '0.75rem', 
              display: 'block',
              fontFamily: 'var(--font-mono)'
            }}>
              {post.author || 'Aksh Team'}
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.3, color: '#fff' }}>{post.title}</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              {desc && desc.length > 120 ? desc.slice(0, 120) + '...' : desc}
            </p>
            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>
              Read Article <span style={{ color: 'var(--color-accent)' }}>→</span>
            </div>
          </div>
        </article>
      </Link>
    </motion.li>
  );
}

export function BlogHighlightSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api.get("/blogs")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        if (!cancelled) {
          setItems(list.length > 0 ? list.slice(0, 3) : FALLBACK_BLOGS);
        }
      })
      .catch(() => { 
        if (!cancelled) setItems(FALLBACK_BLOGS); 
      })
      .finally(() => { 
        if (!cancelled) setLoading(false); 
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="section-padding" style={{ backgroundColor: 'var(--color-primary)' }}>
      <div className="container">
        <header style={{ marginBottom: '4rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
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
              Insights
            </span>
            <h2 className="hero-heading" style={{ color: 'white', fontSize: '3.25rem', marginTop: 0 }}>
              Latest <span className="text-gradient-red">Perspectives</span>
            </h2>
            <p className="section-subtitle" style={{ color: 'var(--text-muted)', margin: 0 }}>Discover technical deep-dives and team insights.</p>
          </div>
          <Link to="/blogs" className="btn btn--ghost">
            View all articles
          </Link>
        </header>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ height: '420px', backgroundColor: 'var(--bg-soft)', border: '1px solid var(--border-subtle)', borderRadius: '16px', opacity: 0.5 }}></div>
            ))}
          </div>
        ) : (
          <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem', padding: 0 }}>
            {items.map((post, idx) => (
              <BlogCard key={post._id} post={post} index={idx} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
