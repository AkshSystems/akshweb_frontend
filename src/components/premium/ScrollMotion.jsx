import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Only animate existing editorial blocks; never hide content or animate a parent of a form.
const targets = [
  ".ph-section-head", ".ph-service-card", ".ph-catalog-card",
  ".ph-article-card", ".ph-job-card", ".ph-steps > li",
  ".ph-company-grid > div", ".ph-contact-grid > div",
  ".ph-about-intro > div", ".ph-mission-grid > article",
  ".ph-values-grid > article", ".ph-review-grid > figure",
  ".ph-svc-heading", ".ph-svc-offering", ".ph-svc-use-cases > article",
  ".ph-svc-outcomes", ".ph-svc-tech > article", ".ph-related > a",
  ".ph-cta-inner > div",
].join(", ");

export default function ScrollMotion() {
  const { pathname } = useLocation();
  useEffect(() => {
    const main = document.querySelector(".ph-main");
    if (!main || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer, mutations, seen;
    function stop() {
      observer?.disconnect();
      mutations?.disconnect();
      main.querySelectorAll(".ph-motion-entered").forEach(node => node.classList.remove("ph-motion-entered"));
      delete main.dataset.phMotion;
    }
    function start() {
      stop();
      if (preference.matches) return;
      seen = new WeakSet();
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || preference.matches) return;
          observer.unobserve(entry.target);
          if (entry.target.isConnected && !entry.target.contains(document.activeElement)) {
            entry.target.classList.add("ph-motion-entered");
          }
        });
      }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
      function register(node) {
        if (seen.has(node) || node.closest("form") || node.querySelector("form")) return;
        seen.add(node);
        // The hero and any content already on screen stay exactly as designed.
        // No hidden pre-animation states; only below-fold content is observed.
        if (node.getBoundingClientRect().top >= window.innerHeight) observer.observe(node);
      }
      function scan(node, callback) {
        if (!(node instanceof Element)) return;
        if (node.matches(targets)) callback(node);
        node.querySelectorAll(targets).forEach(callback);
      }
      scan(main, register);
      // Include asynchronously loaded insights, testimonials and catalog results.
      mutations = new MutationObserver(records => {
        records.forEach(record => {
          record.removedNodes.forEach(node => scan(node, item => observer.unobserve(item)));
          record.addedNodes.forEach(node => scan(node, register));
        });
      });
      mutations.observe(main, { childList: true, subtree: true });
      main.dataset.phMotion = "enabled";
    }
    start();
    preference.addEventListener("change", start);
    return () => {
      preference.removeEventListener("change", start);
      stop();
    };
  }, [pathname]);
  return null;
}
