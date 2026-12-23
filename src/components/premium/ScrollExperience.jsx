import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

// Never hide essential content, intercept scrolling or animate forms.
export default function ScrollExperience() {
  const bar = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const main = document.querySelector(".ph-main");
    if (!main) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY/max)) : 0})`;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    let observer;
    const targets = [...main.querySelectorAll(".ph-section-head, .ph-page-hero-inner, .ph-svc-heading, .ph-company-photo, .ph-svc-outcomes, .ph-services-intro")];
    const sync = () => {
      observer?.disconnect();
      targets.forEach(node => node.classList.remove("cine-reveal", "cine-revealed"));
      if (!media.matches && "IntersectionObserver" in window) {
        observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add("cine-revealed");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: .08 });
        targets.forEach(node => { node.classList.add("cine-reveal"); observer.observe(node); });
      }
      schedule();
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    const resize = "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    resize?.observe(main);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      resize?.disconnect();
      targets.forEach(node => node.classList.remove("cine-reveal", "cine-revealed"));
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);
  return <div className="cine-page-progress" aria-hidden="true"><span ref={bar}/></div>;
}
