import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api.js";
import "./blogs.css";

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return null;
  }
}

export default function BlogDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get(`/blogs/${id}`)
      .then((res) => {
        if (!cancelled) {
          setPost(res.data);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setPost(null);
          const status = e.response?.status;
          if (status === 401) {
            setError("This post requires authentication.");
          } else if (status === 404) {
            setError("Post not found.");
          } else {
            setError(
              e.response?.data?.error || e.message || "Failed to load post."
            );
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="blog-detail-page" aria-busy="true">
        <div className="blog-detail-cover blog-detail-cover--skeleton" />
        <div className="blog-detail-body">
          <div className="blog-detail-skeleton blog-detail-skeleton--title" />
          <div className="blog-detail-skeleton blog-detail-skeleton--text" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="blog-detail-page">
        <div className="blog-detail-empty">
          <p className="blog-detail-error">{error || "Not found."}</p>
          <p className="blog-detail-back">
            <Link to="/blogs">← Back to blogs</Link>
          </p>
        </div>
      </div>
    );
  }

  const dateStr = formatDate(post.createdAt);
  const initial = post.title?.charAt(0)?.toUpperCase() || "B";
  return (
    <article className="blog-detail-page">
      <div className="blog-detail-cover">
        {post.coverImageUrl ? (
          <img
            src={post.coverImageUrl}
            alt={post.title}
            loading="eager"
            decoding="async"
          />
        ) : (
          <div className="blog-detail-cover__placeholder" aria-hidden>
            {initial}
          </div>
        )}
      </div>

      <div className="blog-detail-body">
        <p className="blog-detail-back">
          <Link to="/blogs">← All posts</Link>
        </p>

        <h1 className="blog-detail-title">{post.title}</h1>

        <p className="blog-detail-meta">
          {post.author && (
            <>
              <span>{post.author}</span>
              <span className="blog-detail-meta__sep" aria-hidden>
                {" "}
                ·{" "}
              </span>
            </>
          )}
          {dateStr && post.createdAt && (
            <>
              <time dateTime={post.createdAt}>{dateStr}</time>
              <span className="blog-detail-meta__sep" aria-hidden>
                {" "}
                ·{" "}
              </span>
            </>
          )}
          <span>{post.published ? "Published" : "Draft"}</span>
        </p>

        <div className="blog-detail-article">{post.content}</div>
      </div>
    </article>
  );
}
