import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHero, SectionHead, EmptyState, Arrow } from "../components/premium/Design.jsx";
import { usePublicData, isOpen } from "../components/premium/usePublicData.js";
import { enquiryHref } from "../content/capabilities.js";

export default function CareerPage() {
  const {items, loading, error, retry} = usePublicData("jobs","?open=true");
  const [search,setSearch]=useState("");
  const [department,setDepartment]=useState("");
  const jobs=items.filter(isOpen);
  const departments=[...new Set(jobs.map(j=>j.department).filter(Boolean))].sort();
  const filtered=useMemo(()=>jobs.filter(job=>(!department||job.department===department) && [job.title,job.location,job.department,job.short_description,job.shortDescription].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase().trim())),[jobs,search,department]);
  return <>
    <PageHero label="Careers" title={<>Build meaningful<br/>technology with us.</>} text="We're interested in curious people who care about useful products, thoughtful engineering and collaborative problem-solving."/>
    <section className="ph-section"><div className="ph-container">
      <SectionHead title="Current opportunities." text="Explore published openings and apply directly through the role description."/>
      {loading&&<p role="status">Loading openings…</p>}
      {error&&<div className="ph-empty"><h2>Unable to load openings</h2><p>Please try again.</p><button onClick={retry} className="ph-button ph-button-outline">Retry</button></div>}
      {!loading&&!error&&jobs.length===0&&<EmptyState title="No open positions at the moment." text="Check back for new opportunities, or introduce yourself and tell us about your interests." to={enquiryHref("Career enquiry")} action="Contact our team"/>}
      {jobs.length>0&&<>
        <div className="ph-filters"><label>Search opportunities<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Role, location or keyword"/></label><label>Department<select value={department} onChange={e=>setDepartment(e.target.value)}><option value="">All departments</option>{departments.map(d=><option key={d}>{d}</option>)}</select></label></div>
        <p className="ph-result-count" role="status">{filtered.length} {filtered.length===1?"opportunity":"opportunities"}</p>
        {filtered.length===0&&<div className="ph-empty"><h2>No matching roles</h2><button className="ph-button ph-button-outline" onClick={()=>{setSearch("");setDepartment("");}}>Clear filters</button></div>}
        <div className="ph-job-list">{filtered.map(job=><Link to={`/career/${job._id||job.id}`} key={job._id||job.id} className="ph-job-card"><div><h3>{job.title}</h3><p>{job.short_description||job.shortDescription||job.description}</p><span>{[job.department,job.location,job.employment_type||job.employmentType].filter(Boolean).join(" · ")}</span></div><span className="ph-card-link">View role <Arrow/></span></Link>)}</div>
      </>}
    </div></section>
    <section className="ph-section ph-dark"><div className="ph-container"><SectionHead title="A culture of curiosity." text="We value people who ask questions, share knowledge and take ownership of good work."/><div className="ph-values-grid"><article><h3>Learn continuously.</h3><p>Explore new ideas and stay open to better ways of solving problems.</p></article><article><h3>Build thoughtfully.</h3><p>Care about quality and the people who use the systems we create.</p></article><article><h3>Work together.</h3><p>Collaborate with respect, transparency and a shared sense of responsibility.</p></article></div></div></section>
  </>;
}
