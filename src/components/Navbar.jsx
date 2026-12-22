import { useCallback, useEffect, useId, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logo from "../assets/logo-white.png";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  // { to: "/blogs", label: "Blogs" },
  { to: "/contact", label: "Contact" },
  { to: "/career", label: "Career" },
];

const navClass = ({ isActive }) =>
  `navbar__link${isActive ? " navbar__link--active" : ""}`;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const menuId = useId();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [location.pathname, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__bar">
        <NavLink to="/" className="navbar__logo" end onClick={closeMenu}>
          <img src={logo} alt="Aksh Systems" style={{ height: '48px' }} />
        </NavLink>

        <nav id={menuId} className="navbar__desktop-links">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink key={to} to={to} className={navClass} end={end}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__desktop-cta">
          <NavLink to="/contact?subject=Project%20consultation" className="btn btn--primary btn--sm navbar__cta">
            Discuss a Project
          </NavLink>
        </div>

        <button
          type="button"
          className={`navbar__toggle ${menuOpen ? 'navbar__toggle--active' : ''}`}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      <div
        className={`navbar__backdrop${menuOpen ? " navbar__backdrop--visible" : ""}`}
        aria-hidden={!menuOpen}
        onClick={closeMenu}
      />

      <nav
        className={`navbar__drawer${menuOpen ? " navbar__drawer--open" : ""}`}
        aria-label="Primary mobile"
        aria-hidden={!menuOpen}
      >
        <div className="navbar__drawer-inner">
          {NAV_LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              className={navClass}
              end={end}
              onClick={closeMenu}
            >
              {label}
            </NavLink>
          ))}
          <NavLink to="/contact?subject=Project%20consultation" className="btn btn--primary btn--sm" style={{ marginTop: '2rem' }} onClick={closeMenu}>
            Discuss a Project
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
