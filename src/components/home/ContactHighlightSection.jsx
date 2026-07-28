import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../services/api.js";

const initialForm = { name: "", email: "", message: "" };

export function ContactHighlightSection() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post("/contacts", form);
      setSuccess(true);
      setForm(initialForm);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));

  return (
    <section className="section-padding overflow-hidden relative" style={{ backgroundColor: 'var(--color-primary)' }}>
      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '5rem', alignItems: 'center' }}>
          
          {/* Left Side: Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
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
              Contact Us
            </span>
            <h2 className="hero-heading" style={{ fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)', lineHeight: 1.1, marginBottom: '2rem', marginTop: 0 }}>
              Let&apos;s build <br/> something <span className="text-gradient-red">enduring</span>.
            </h2>
            <p className="section-subtitle" style={{ maxWidth: '450px', marginBottom: '3.5rem', color: 'var(--text-muted)' }}>
              Whether you have a specific project in mind or just want to explore the possibilities, we&apos;re here to architect your next scale.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ 
                  width: '52px', 
                  height: '52px', 
                  borderRadius: '12px', 
                  background: 'rgba(255, 45, 45, 0.05)', 
                  border: '1px solid rgba(255, 45, 45, 0.15)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.2rem' 
                }}>📍</div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Global Base</h4>
                  <p style={{ margin: 0, fontWeight: 600, color: '#fff' }}>Bangalore, Karnataka, India</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ 
                  width: '52px', 
                  height: '52px', 
                  borderRadius: '12px', 
                  background: 'rgba(255, 45, 45, 0.05)', 
                  border: '1px solid rgba(255, 45, 45, 0.15)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '1.2rem' 
                }}>✉️</div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Email Us</h4>
                  <p style={{ margin: 0, fontWeight: 600, color: '#fff' }}>contact@akshsystems.com</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Side: Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card"
            style={{ 
              padding: '3rem', 
              borderRadius: '20px', 
              boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-soft)',
              position: 'relative' 
            }}
          >
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  style={{ textAlign: 'center', padding: '2rem' }}
                >
                  <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>✨</div>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: '#fff' }}>Message Received</h3>
                  <p style={{ color: 'var(--text-muted)' }}>We have received your transmissions. Our team will reach out shortly.</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
                >
                  <div className="floating-input">
                    <input 
                      type="text" 
                      required 
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      placeholder="Your Name"
                      className="contact-input"
                    />
                  </div>
                  <div className="floating-input">
                    <input 
                      type="email" 
                      required 
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      placeholder="Email Address"
                      className="contact-input"
                    />
                  </div>
                  <div className="floating-input">
                    <textarea 
                      required 
                      rows={4}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Tell us about your project..."
                      className="contact-input"
                      style={{ resize: 'none' }}
                    />
                  </div>
                  
                  {error && <p style={{ color: '#FF2D2D', fontSize: '0.85rem', margin: 0 }}>{error}</p>}
                  
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="btn btn--primary"
                    style={{ width: '100%', padding: '1.1rem', borderRadius: '12px', fontSize: '1rem', fontWeight: 700 }}
                  >
                    {loading ? "Sending Transmission..." : "Send Message"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

        </div>
      </div>

      {/* Decorative Background */}
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        left: '-10%',
        width: '40vw',
        height: '40vw',
        background: 'radial-gradient(circle, rgba(255, 45, 45, 0.03) 0%, transparent 70%)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />
    </section>
  );
}
