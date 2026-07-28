import { Link } from "react-router-dom";
import { Container } from "../ui/Container.jsx";
import { ParticleGridBg } from "./ParticleGridBg.jsx";
import { HeroVisual } from "./HeroVisual.jsx";

export function HeroSection() {
  const headlineText = "Building the Future with Technology";
  const headlineWords = headlineText.split(" ");

  return (
    <section className="home-hero">
      {/* Animated red particle grid mesh background */}
      <ParticleGridBg />

      {/* Red radial glow backplate behind headline */}
      <div className="home-hero__glow-backplate" aria-hidden="true" />

      <Container className="home-hero__container">
        <div className="home-hero__layout">
          {/* Left Side: Headline & CTAs */}
          <div className="home-hero__left">
            <h1 className="hero-heading-new">
              {headlineWords.map((word, i) => {
                const isFuture = word.toLowerCase().includes("future");
                return (
                  <span 
                    key={i} 
                    className={`animate-fade-up ${isFuture ? "text-gradient-red" : ""}`}
                    style={{ 
                      display: "inline-block", 
                      marginRight: "0.22em",
                      animationDelay: `${i * 60 + 100}ms`
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </h1>
            
            <p 
              className="home-hero__tagline-new animate-fade-up"
              style={{ animationDelay: '550ms' }}
            >
              Architecting resilient digital infrastructures and 
              innovative software solutions that redefine the scale 
              of modern enterprise architecture.
            </p>

            <div 
              className="home-hero__actions-new animate-fade-up"
              style={{ animationDelay: '700ms' }}
            >
              <Link to="/contact" className="btn btn--primary btn--lg">
                Get Started
              </Link>
              <a href="#services-highlight" className="btn btn--neon btn--lg">
                Our Capabilities
              </a>
            </div>
          </div>

          {/* Right Side: 3D isometric dashboard mockup */}
          <div 
            className="home-hero__right animate-fade-up"
            style={{ animationDelay: '400ms' }}
          >
            <HeroVisual />
          </div>
        </div>
      </Container>

      {/* Animated Scroll Indicator */}
      <div className="home-hero__scroll animate-fade-up" style={{ animationDelay: '1000ms' }}>
        <div className="scroll-indicator">
          {/* Standard CSS animation style for bouncing dot */}
          <div 
            className="scroll-dot"
            style={{
              animation: "scrollBounce 1.5s infinite ease-in-out"
            }}
          />
          <style>{`
            @keyframes scrollBounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(12px); }
            }
          `}</style>
        </div>
        <span>Scroll to Explore</span>
      </div>
    </section>
  );
}
