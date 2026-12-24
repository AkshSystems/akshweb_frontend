import { Link,useParams } from "react-router-dom";
import { PageHero } from "../components/premium/Design.jsx";
import { editorialArticles } from "../content/editorialArticles.js";
import NotFoundPage from "./NotFoundPage.jsx";

export default function EditorialArticlePage(){
  const {slug}=useParams();
  const post=editorialArticles.find(article=>article.slug===slug);
  if(!post)return <NotFoundPage/>;
  return <article>
    <PageHero label={post.category} title={post.title} text={post.excerpt}/>
    <section className="ph-section"><div className="ph-container ph-article-body">
      <Link className="ph-text-link" to="/blogs">← All insights</Link>
      <p className="ph-meta">By {post.author} · Prepared <time dateTime={post.dateCreated}>{new Intl.DateTimeFormat("en-GB",{dateStyle:"long",timeZone:"UTC"}).format(new Date(post.dateCreated+"T00:00:00Z"))}</time></p>
      <p className="ph-lead">{post.intro}</p>
      {post.sections.map(section=><section key={section.heading}>
        <h2>{section.heading}</h2>
        {section.paragraphs?.map(p=><p key={p}>{p}</p>)}
        {section.bullets&&<ul>{section.bullets.map(point=><li key={point}>{point}</li>)}</ul>}
      </section>)}
      <section><h2>References and further reading</h2><ul>{post.sources.map(source=><li key={source.url}><a className="ph-text-link" href={source.url}>{source.label}</a></li>)}</ul></section>
      <section><h2>Related AKSH Systems resources</h2><ul>{post.links.map(link=><li key={link.path}><Link className="ph-text-link" to={link.path}>{link.label}</Link></li>)}</ul></section>
    </div></section>
  </article>;
}
