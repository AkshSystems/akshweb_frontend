import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AppFooter } from "./AppFooter.jsx";
import { Navbar } from "./Navbar.jsx";
import ScrollMotion from "./premium/ScrollMotion.jsx";

export function MainLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash && document.getElementById(hash.slice(1))) document.getElementById(hash.slice(1)).scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return <div className="public-site">
    <a className="ph-skip" href="#main-content">Skip to content</a>
    <Navbar/>
    <ScrollMotion/>
    <main id="main-content" className="ph-main" tabIndex={-1}><Outlet/></main>
    <AppFooter/>
  </div>;
}
