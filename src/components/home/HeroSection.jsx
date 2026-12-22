import { Link } from "react-router-dom";
import { Container } from "../ui/Container.jsx";
import { ParticleGridBg } from "./ParticleGridBg.jsx";
import { HeroVisual } from "./HeroVisual.jsx";

export function HeroSection() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-heading">
      <ParticleGridBg />
      <div className="home-hero__glow-backplate" aria-hidden="true" />
      <Container className="home-hero__container">
        <div className="home-hero__layout">
          <div className="home-hero__left">
            <p className="home-hero__eyebrow">AKSH SYSTEMS · YOUR TECHNOLOGY PARTNER</p>
            <h1 id="home-hero-heading" className="hero-heading-new">
              We build digital experiences that <span className="text-gradient-red">move businesses forward.</span>
            </h1>
            <p className="home-hero__tagline-new">
              From high-performing websites and custom software to cloud,
              cybersecurity and AI solutions — we turn your ideas into
              secure, scalable products that are easy to use.
            </p>
            <div className="home-hero__actions-new">
              <Link to="/contact?subject=Project%20consultation" className="btn btn--primary btn--lg">
                Let&apos;s discuss your project <span aria-hidden="true">↗</span>
              </Link>
              <a href="#services-highlight" className="btn btn--neon btn--lg">
                Explore our services
              </a>
            </div>
            <p className="home-hero__reassurance">
              Clear communication · Practical solutions · Built around your goals
            </p>
          </div>
          <div className="home-hero__right">
            <HeroVisual />
          </div>
        </div>
      </Container>
      <a href="#services-highlight" className="home-hero__scroll" aria-label="Explore our services">
        <span>Discover what we can build</span>
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
