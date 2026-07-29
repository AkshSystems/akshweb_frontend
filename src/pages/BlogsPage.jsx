import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";
import { blogShortDescription } from "../utils/blogExcerpt.js";
import "./blogs.css";

function BlogCard({ post }) {
  const desc = blogShortDescription(post);
  const initial = post.title?.charAt(0)?.toUpperCase() || "B";

  return (
    <li>
      <article className="blog-card">
        <div className="blog-card__media">
          {post.coverImageUrl ? (
            <img
              src={post.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="blog-card__placeholder" aria-hidden>
              {initial}
            </div>
          )}
        </div>
        <div className="blog-card__body">
          <h2 className="blog-card__title">{post.title}</h2>
          <p className="blog-card__desc">
            {desc || "Read the full article for more."}
          </p>
          <p className="blog-card__meta">
            {post.published ? "Published" : "Draft"}
            {post.author ? ` · ${post.author}` : ""}
          </p>
          <Link to={`/blogs/${post._id}`} className="blog-card__cta">
            Read more
          </Link>
        </div>
      </article>
    </li>
  );
}

export default function BlogsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get("/blogs")
      .then((res) => {
        if (!cancelled) {
          setItems(Array.isArray(res.data) ? res.data : []);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setItems([]);
          setError("Unable to load blog posts at this time.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="blogs-page">
      <header className="blogs-hero">
        <div className="blogs-hero__inner">
          <p className="blogs-hero__label">Aksh Systems</p>
          <h1 className="blogs-hero__title">Blogs</h1>
          <p className="blogs-hero__lead">
            Articles, tech insights, and architectural perspectives from the Aksh Systems engineering team.
          </p>
        </div>
      </header>

      <div className="blogs-body">
        {error && (
          <p className="blogs-banner blogs-banner--error" role="alert">
            {error}
          </p>
        )}

        {loading && (
          <ul className="blogs-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <li key={i}>
                <div className="blog-skeleton-card">
                  <div className="blogs-skeleton" aria-hidden />
                  <div className="blogs-skeleton-body" aria-hidden />
                </div>
              </li>
            ))}
          </ul>
        )}

        {!loading && !error && items.length === 0 && (
          <p className="blogs-banner blogs-banner--info">
            No published articles at this time. Check back soon!
          </p>
        )}

        {!loading && items.length > 0 && (
          <ul className="blogs-grid">
            {items.map((b) => (
              <BlogCard key={b._id} post={b} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
