import { useEffect,useState } from "react";
import { Link,useParams } from "react-router-dom";
import { api } from "../services/api.js";
import { EmptyState,PageHero } from "../components/premium/Design.jsx";
import { SeoHead } from "../seo/SeoHead.jsx";
import { articleMeta, pendingMeta } from "../seo/metadata.js";
import { isPublished } from "../components/premium/usePublicData.js";

export default function BlogDetailPage(){
  const {id}=useParams();
  const [state,setState]=useState({loading:true});
  useEffect(()=>{
    const controller=new AbortController();
    setState({loading:true});
    api.get(`blogs/${encodeURIComponent(id)}`,{signal:controller.signal}).then(({data})=>{
      if(!controller.signal.aborted)setState({post:data&&isPublished(data)?data:null});
    }).catch(()=>{if(!controller.signal.aborted)setState({post:null});});
    return ()=>controller.abort();
  },[id]);
  const path="/blogs/"+encodeURIComponent(id);
  if(state.loading)return <><SeoHead data={pendingMeta(path)}/><section className="ph-section"><div className="ph-container" role="status">Loading article…</div></section></>;
  if(!state.post)return <><SeoHead data={articleMeta(path,null)}/><section className="ph-section"><div className="ph-container"><EmptyState title="Article unavailable" text="This article may no longer be published." to="/blogs" action="Return to insights"/></div></section></>;
  const post=state.post;
  const date=new Date(post.created_at||post.createdAt);
  const meta=[post.author,!Number.isNaN(date.getTime())?date.toLocaleDateString(undefined,{dateStyle:"medium"}):null].filter(Boolean).join(" · ");
  return <article><SeoHead data={articleMeta(path,post)}/><PageHero label="Insights" title={post.title} text={meta||post.excerpt||""}/><section className="ph-section"><div className="ph-container ph-article-body"><Link className="ph-text-link" to="/blogs">← All insights</Link>{(post.cover_image_url||post.coverImageUrl)&&<img loading="lazy" src={post.cover_image_url||post.coverImageUrl} alt=""/>}<div className="ph-preserve">{post.content}</div></div></section></article>;
}
