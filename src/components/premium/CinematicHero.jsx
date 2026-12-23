import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "./Design.jsx";
import build from "../../assets/cinematic-build.webp";
import modernize from "../../assets/cinematic-modernize.webp";
import protect from "../../assets/cinematic-protect.webp";
import people from "../../assets/executive-team.webp";

const scenes = [
  { name: "Build", title: "Ideas into real systems.", description: "Custom software, websites and mobile experiences engineered around your business.", image: build, alt: "Conceptual digital campus with connected web, mobile and server systems", href: "/services/software-engineering", action: "Explore software engineering" },
  { name: "Modernize", title: "Infrastructure ready to evolve.", description: "Cloud architecture, automation and scalable foundations for the next stage of your organization.", image: modernize, alt: "Conceptual cloud-connected data center and digital infrastructure", href: "/services/cloud-services", action: "Explore cloud services" },
  { name: "Protect", title: "Confidence built in.", description: "Security-aware engineering, risk assessment and practical safeguards across your systems.", image: protect, alt: "Conceptual security shield protecting interconnected applications and infrastructure", href: "/services/cybersecurity", action: "Explore cybersecurity" },
  { name: "Partner", title: "People behind the technology.", description: "Clear communication, accountable delivery and thoughtful technology decisions from discovery onward.", image: people, alt: "Illustrative collaboration of technology professionals around a laptop", href: "/about", action: "Meet AKSH Systems" },
];

const motionQuery = "(min-width: 1051px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
const clamp = n => Math.max(0, Math.min(1, n));

export default function CinematicHero() {
  const track = useRef(null), stage = useRef(null), frames = useRef([]);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const motion = useRef(false);
  const navHeight = () => document.querySelector(".ph-nav")?.offsetHeight || 0;
  useEffect(() => {
    const media = window.matchMedia(motionQuery);
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!motion.current || !track.current || !stage.current) return;
      const range = track.current.offsetHeight - stage.current.offsetHeight;
      const progress = range > 0 ? clamp((navHeight() - track.current.getBoundingClientRect().top) / range) : 0;
      const position = progress * (scenes.length - 1);
      const index = Math.round(position);
      setActive(index);
      stage.current.style.setProperty("--cine-progress", progress);
      frames.current.forEach((frame, i) => {
        if (!frame) return;
        const distance = Math.abs(position - i);
        frame.style.setProperty("--frame-alpha", String(clamp(1 - distance)));
        frame.style.setProperty("--frame-scale", String(1 + (1 - clamp(distance)) * .045));
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const sync = () => {
      motion.current = media.matches;
      setPinned(media.matches);
      if (!media.matches) {
        stage.current?.style.removeProperty("--cine-progress");
        frames.current.forEach(frame => { frame?.style.removeProperty("--frame-alpha"); frame?.style.removeProperty("--frame-scale"); });
      }
      schedule();
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  function selectScene(i) {
    if (motion.current && track.current && stage.current) {
      const range = track.current.offsetHeight - stage.current.offsetHeight;
      window.scrollTo({ top: window.scrollY + track.current.getBoundingClientRect().top - navHeight() + range * i / (scenes.length - 1), behavior: "smooth" });
    } else setActive(i);
  }
  const scene = scenes[active];
  return <section ref={track} className="cine-track" data-scroll-mode={pinned ? "pinned" : "compact"} data-active-scene={scene.name.toLowerCase()} aria-labelledby="cine-title">
    <div className="cine-stage" ref={stage}>
      <div className="ph-container cine-stage-inner">
        <div className="cine-copy">
          <p className="ph-eyebrow"><span/> IT consulting &amp; engineering</p>
          <h1 id="cine-title">Technology built for <em>business.</em></h1>
          <p className="cine-lead">We design, develop and secure digital solutions that help organizations modernize, operate with confidence and grow.</p>
          <div className="cine-actions">
            <Link to="/services" className="ph-button">Explore our services <Arrow/></Link>
            <Link to="/about" className="ph-button cine-outline">Get to know us</Link>
          </div>
          <div className="cine-story" id="cine-story">
            <span className="cine-chapter">{String(active+1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")} — {scene.name}</span>
            <h2>{scene.title}</h2>
            <p>{scene.description}</p>
            <Link className="cine-story-link" to={scene.href}>{scene.action} <Arrow diagonal/></Link>
          </div>
        </div>
        <div className="cine-screen">
          <figure className="cine-visual">
            {scenes.map((item,i) => <img key={item.name} ref={el => {frames.current[i]=el;}} data-current={active === i} src={item.image} alt={active === i ? item.alt : ""} aria-hidden={active !== i} width={1280} height={853} fetchPriority={i === 0 ? "high" : "low"} loading="eager"/>)}
            <figcaption>{active === 3 ? "Illustrative team collaboration" : "Conceptual technology visualization"}</figcaption>
          </figure>
          <div className="cine-controls" role="group" aria-label="Explore the cinematic story">
            {scenes.map((item,i)=><button type="button" key={item.name} aria-pressed={i === active} aria-controls="cine-story" onClick={()=>selectScene(i)}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>{item.name}</button>)}
          </div>
          <div className="cine-scene-progress" aria-hidden="true"><span style={{"--compact-progress": (active+1)/scenes.length}}/></div>
          <div className="cine-foot"><span>{pinned ? "Scroll to explore each chapter" : "Select a chapter to explore"}</span><Link to="#cine-solutions">Skip to solutions <span aria-hidden="true">↓</span></Link></div>
        </div>
      </div>
    </div>
  </section>;
}
