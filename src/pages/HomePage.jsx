import React, { Component } from "react";
import { HeroSection } from "../components/home/HeroSection.jsx";
import { AboutSection } from "../components/home/AboutSection.jsx";
import { BlogHighlightSection } from "../components/home/BlogHighlightSection.jsx";
import { ContactHighlightSection } from "../components/home/ContactHighlightSection.jsx";
import { NewsletterSection } from "../components/home/NewsletterSection.jsx";
import { ServicesHighlightSection } from "../components/home/ServicesHighlightSection.jsx";
import { TestimonialsSection } from "../components/home/TestimonialsSection.jsx";
import { WhatWeDoSection } from "../components/home/WhatWeDoSection.jsx";
import "./home.css";

class SectionErrorBoundary extends Component {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error(`[React Error] Section "${this.props.name}":`, error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="container" style={{ 
          padding: '3rem 2rem', 
          margin: '2rem auto',
          background: 'rgba(255, 45, 45, 0.05)', 
          border: '1px solid rgba(255, 45, 45, 0.2)', 
          borderRadius: '12px',
          color: '#FF4D4D', 
          fontFamily: 'monospace' 
        }}>
          <h3>Error in {this.props.name}</h3>
          <p>{this.state.error?.message}</p>
          <pre style={{ fontSize: '0.85rem', overflowX: 'auto', marginTop: '1rem', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function HomePage() {
  React.useEffect(() => {
    const old = document.getElementById("react-dom-debug-overlay");
    if (old) old.remove();
  }, []);

  return (
    <div className="home-page">
      <SectionErrorBoundary name="HeroSection">
        <HeroSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="AboutSection">
        <AboutSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="WhatWeDoSection">
        <WhatWeDoSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="ServicesHighlightSection">
        <ServicesHighlightSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="BlogHighlightSection">
        <BlogHighlightSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="TestimonialsSection">
        <TestimonialsSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="ContactHighlightSection">
        <ContactHighlightSection />
      </SectionErrorBoundary>
      
      <SectionErrorBoundary name="NewsletterSection">
        <NewsletterSection />
      </SectionErrorBoundary>
    </div>
  );
}
