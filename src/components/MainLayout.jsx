import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AppFooter } from "./AppFooter.jsx";
import { Navbar } from "./Navbar.jsx";
import ScrollExperience from "./premium/ScrollExperience.jsx";

const titles = { "/": "Technology built for business", "/about": "About us", "/services": "Services", "/blogs": "Insights", "/career": "Careers", "/contact": "Contact", "/terms-and-conditions": "Terms & Conditions", "/policies": "Policies" };
export function MainLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash && document.getElementById(hash.slice(1))) document.getElementById(hash.slice(1)).scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
    document.title = `${titles[pathname] || (pathname.startsWith("/services/") ? "Service details" : pathname.startsWith("/career/") ? "Job details" : pathname.startsWith("/blogs/") ? "Article" : "Page")} | AKSH Systems`;
  }, [pathname, hash]);
  return <div className="public-site">
    <a className="ph-skip" href="#main-content">Skip to content</a>
    <Navbar/>
    <ScrollExperience/>
    <main id="main-content" className="ph-main" tabIndex={-1}><Outlet/></main>
    <AppFooter/>
  </div>;
}
