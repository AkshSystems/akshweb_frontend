import { useState } from "react";
import { Link } from "react-router-dom";
import hero from "../assets/executive-team.webp";
import logo from "../assets/logo-white1.png";
import { capabilities, enquiryHref, serviceHref } from "../content/capabilities.js";
import { Arrow, SectionHead, ServiceCards, Approach } from "../components/premium/Design.jsx";
import { usePublicData, isPublished } from "../components/premium/usePublicData.js";
import { Turnstile,useBotChallenge } from "../components/Turnstile.jsx";
import { api } from "../services/api.js";
import { trackEnquiry } from "../analytics/analytics.js";
import { submitContact, contactSuccessMessage, contactErrorMessage } from "../services/contact.js";
import { blogShortDescription } from "../utils/blogExcerpt.js";

function QuickEnquiry() {
  const challenge=useBotChallenge();
  const [form,setForm] = useState({ name: "", email: "", message: "" });
  const [submitting,setSubmitting] = useState(false);
  const [status,setStatus] = useState(null);
  async function submit(event) {
    event.preventDefault();
    if(submitting||!challenge.ready) return;
    setSubmitting(true); setStatus(null);
    try {
      const saved = await submitContact(api, {...form,turnstileToken:challenge.token});
      trackEnquiry();
      setStatus({ ok:true, text:contactSuccessMessage(saved) });
      setForm({ name:"", email:"", message:"" });
    } catch (error) { setStatus({ok:false,text:contactErrorMessage(error)}); }
    finally {setSubmitting(false);challenge.reset();}
  }
  return <form method="post" onSubmit={submit} className="ph-quick-form" aria-busy={submitting}>
    <h3>Tell us what you're working on.</h3>
    {status && <p role={status.ok?"status":"alert"} className={status.ok?"ph-status ph-success":"ph-status ph-error"}>{status.text}</p>}
    <label>Name<input name="name" required maxLength={120} autoComplete="name" value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="Your name"/></label>
    <label>Email<input name="email" required maxLength={254} autoComplete="email" type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label>
    <label>Message<textarea name="message" required rows={4} maxLength={10000} value={form.message} onChange={e => setForm({...form,message:e.target.value})} placeholder="Your project, question or challenge"/></label>
    <Turnstile challenge={challenge} action="contact"/>
    <button className="ph-button" disabled={submitting||!challenge.ready}>{submitting?"Sending…":"Send message"}<Arrow/></button>
    <p className="ph-form-note">Your information is used to respond to your enquiry. Read our <Link to="/policies#privacy" target="_blank" rel="noopener noreferrer" aria-label="Privacy policy (opens in a new tab)">privacy policy</Link>.</p>
  </form>;
}
function PublishedContent() {
  const {items:posts} = usePublicData("blogs","?published=true");
  const {items:reviews} = usePublicData("testimonials","?featured=true");
  const published = posts.filter(isPublished).slice(0,3);
  const testimonials = reviews.filter(r=>r.featured===true && r.content && r.name).slice(0,3);
  return <>
    {testimonials.length > 0 && <section className="ph-section ph-reviews"><div className="ph-container">
      <SectionHead label="Client perspectives" title="What our clients say."/>
      <div className="ph-review-grid">{testimonials.map(r=><figure key={r.id||r._id}><blockquote>{r.content}</blockquote><figcaption><strong>{r.name}</strong>{(r.role||r.company)&&<span>{[r.role,r.company].filter(Boolean).join(" · ")}</span>}</figcaption></figure>)}</div>
    </div></section>}
    {published.length>0 && <section className="ph-section"><div className="ph-container">
      <SectionHead label="Insights" title="Thinking beyond the build." action={<Link className="ph-text-link" to="/blogs">All insights <Arrow/></Link>}/>
      <div className="ph-article-grid">{published.map(post=><Link key={post.id||post._id} className="ph-article-card" to={`/blogs/${post.id||post._id}`}>
        {(post.cover_image_url||post.coverImageUrl)&&<img loading="lazy" alt="" src={post.cover_image_url||post.coverImageUrl}/>}<div><h3>{post.title}</h3><p>{blogShortDescription(post)}</p><span className="ph-card-link">Read article <Arrow/></span></div>
      </Link>)}</div>
    </div></section>}
  </>;
}
export default function HomePage() {
  return <div className="ph-home">
    <section className="ph-hero ph-hero-executive">
      <div className="ph-container ph-hero-inner">
      <div className="ph-hero-copy">
        <p className="ph-eyebrow"><span/> IT consulting &amp; engineering</p>
        <h1>Technology built<br className="ph-desktop-break"/> for <em>business.</em></h1>
        <p className="ph-hero-lead">We design, develop and secure custom software, websites and cloud solutions that help organizations modernize, operate with confidence and grow.</p>
        <div className="ph-action-row"><Link to="/services" className="ph-button">Explore our services <Arrow/></Link><Link to="/about" className="ph-button ph-button-outline">Get to know us</Link></div>
        <div className="ph-hero-note"><span className="ph-red-line"/> Software. Cloud. Security. <span className="ph-note-divider"/> Built with purpose.</div>
      </div>
      <figure className="ph-hero-media">
        <img src={hero} alt="Illustration of four technology professionals collaborating around a laptop in a bright office" width="1536" height="1024" fetchPriority="high"/>
        <figcaption>Illustrative team collaboration</figcaption>
      </figure>
      </div>
    </section>
    <section className="ph-capability-band" aria-label="Explore core capabilities">
      <div className="ph-container ph-band-inner">
        <p>Our expertise</p>
        {[capabilities[0], capabilities[3], capabilities[4]].map(c=><Link to={serviceHref(c.slug)} key={c.slug}>{c.title}<Arrow diagonal/></Link>)}
      </div>
    </section>
    <section className="ph-section"><div className="ph-container">
      <SectionHead label="What we do" title={<>Solutions for every<br className="ph-desktop-break"/> stage of your journey.</>} text="From the first idea to the infrastructure behind it, our capabilities cover the full digital product lifecycle."/>
      <ServiceCards/>
    </div></section>
    <Approach/>
    <section className="ph-section ph-company"><div className="ph-container ph-company-grid">
      <div className="ph-company-photo ph-company-mark"><img src={logo} alt="" loading="lazy" width="180" height="180"/><span>AKSH SYSTEMS</span><p>Software · Cloud · Security</p></div>
      <div><p className="ph-eyebrow">Who we are</p><h2>Built on trust.<br/>Driven by craft.</h2><p className="ph-lead">AKSH Systems Private Limited is an independent technology company focused on practical solutions, clear communication and dependable engineering.</p><ul className="ph-checklist"><li>Thoughtful, business-first design</li><li>Privacy and security considered from the start</li><li>Maintainable systems and transparent delivery</li></ul><Link to="/about" className="ph-text-link">About AKSH Systems <Arrow/></Link></div>
    </div></section>
    <PublishedContent/>
    <section className="ph-section ph-home-contact"><div className="ph-container ph-contact-grid">
      <div><p className="ph-eyebrow">Contact us</p><h2>Every great project<br/>starts with a conversation.</h2><p className="ph-lead">Have an idea, a challenge, or simply a question? Tell us about it. We'll work with you to understand the next step.</p><a className="ph-contact-email" href="mailto:contact@akshsystems.com">contact@akshsystems.com <Arrow diagonal/></a><Link to={enquiryHref("Project consultation")} className="ph-text-link">See company contact details <Arrow/></Link></div>
      <QuickEnquiry/>
    </div></section>
  </div>;
}
