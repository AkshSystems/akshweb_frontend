import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHero, SectionHead, EmptyState, Arrow } from "../components/premium/Design.jsx";
import { usePublicData, isPublished } from "../components/premium/usePublicData.js";
import { blogShortDescription } from "../utils/blogExcerpt.js";

export default function BlogsPage() {
  const {items,loading,error,retry}=usePublicData("blogs","?published=true");
  const [search,setSearch]=useState("");
  const posts=items.filter(isPublished);
  const results=posts.filter(post=>[post.title,post.excerpt,post.author,...(Array.isArray(post.tags)?post.tags:[])].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase().trim()));
  return <>
    <PageHero label="Insights" title={<>Ideas from the<br/>engineering world.</>} text="Explore perspectives on software, technology architecture, security and building digital products."/>
    <section className="ph-section"><div className="ph-container">
      <SectionHead title="Latest articles."/>
      <p><Link to="/resources/software-project-brief" className="ph-text-link">Free software project brief template and checklist <Arrow/></Link></p>
      {loading&&<p role="status">Loading articles…</p>}
      {error&&<div className="ph-empty"><h2>Articles are temporarily unavailable.</h2><button className="ph-button ph-button-outline" onClick={retry}>Try again</button></div>}
      {!loading&&!error&&!posts.length&&<EmptyState title="New perspectives are on the way." text="There are no published articles yet. Visit our services to learn more about our areas of expertise." to="/services" action="Explore services"/>}
      {posts.length>0&&<><div className="ph-filters"><label>Search articles<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search titles, topics or authors"/></label></div><p className="ph-result-count" role="status">{results.length} {results.length===1?"article":"articles"}</p></>}
      {posts.length>0&&!results.length&&<div className="ph-empty"><h2>No matching articles</h2><button className="ph-button ph-button-outline" onClick={()=>setSearch("")}>Clear search</button></div>}
      <div className="ph-article-grid">{results.map(post=><Link to={`/blogs/${post.id||post._id}`} className="ph-article-card" key={post.id||post._id}>
        {(post.cover_image_url||post.coverImageUrl)?<img src={post.cover_image_url||post.coverImageUrl} alt="" loading="lazy"/>:<div className="ph-article-placeholder">Insights</div>}
        <div>{post.author&&<p className="ph-meta">{post.author}</p>}<h3>{post.title}</h3><p>{blogShortDescription(post)}</p><span className="ph-card-link">Read article <Arrow/></span></div>
      </Link>)}</div>
    </div></section>
  </>;
}
