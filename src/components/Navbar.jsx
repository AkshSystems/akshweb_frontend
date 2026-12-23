import { useEffect, useId, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Brand, Arrow } from "./premium/Design.jsx";
import { enquiryHref } from "../content/capabilities.js";

const links = [
  ["/", "Home"], ["/about", "About"], ["/services", "Services"],
  ["/blogs", "Insights"], ["/career", "Careers"], ["/contact", "Contact"],
];
export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const menuId = useId();
  const button = useRef(null);
  useEffect(() => setOpen(false), [location.key]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1025px)");
    const closeOnDesktop = event => { if (event.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = event => { if (event.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return <header className="ph-nav">
    <div className="ph-container ph-nav-inner">
      <Brand/>
      <nav aria-label="Main navigation" className="ph-desktop-nav">
        {links.map(([to, label]) => <NavLink key={to} end={to === "/"} to={to}>{label}</NavLink>)}
      </nav>
      <NavLink className="ph-button ph-nav-cta" to={enquiryHref("Project consultation")}>Discuss a project <Arrow diagonal/></NavLink>
      <button ref={button} type="button" className="ph-mobile-toggle" aria-label={open ? "Close navigation menu" : "Open navigation menu"} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(o => !o)}>{open ? "Close ✕" : "Menu ☰"}</button>
    </div>
    <nav id={menuId} hidden={!open} className="ph-mobile-nav" aria-label="Mobile navigation">
      {links.map(([to, label]) => <NavLink key={to} end={to === "/"} to={to} onClick={() => setOpen(false)}>{label}<Arrow/></NavLink>)}
      <NavLink className="ph-button" to={enquiryHref("Project consultation")} onClick={() => setOpen(false)}>Discuss a project <Arrow/></NavLink>
    </nav>
  </header>;
}
