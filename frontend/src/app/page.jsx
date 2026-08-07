"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AuthPanel from "../components/AuthPanel";
import Header from "../components/Header";
import { getCategoryStats, getPosts } from "../store/slices/postsSlice";

export default function HomePage() {
  const dispatch = useDispatch();
  const { posts, loading, error, categoryStats } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    dispatch(getPosts());
    dispatch(getCategoryStats());
  }, [dispatch]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === "All") {
      return posts;
    }

    return posts.filter((post) => post.category === selectedCategory);
  }, [posts, selectedCategory]);

  return (
    <main>
      <Header />
      {!user && <AuthPanel />}

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Latest Posts</h2>
        {categoryStats.length > 0 && (
          <div className="row" style={{ marginTop: "0.5rem", marginBottom: "0.8rem" }}>
            <button
              type="button"
              className={selectedCategory === "All" ? "primary" : "ghost"}
              onClick={() => setSelectedCategory("All")}
            >
              All ({posts.length})
            </button>
            {categoryStats.map((item) => (
              <button
                key={item.name}
                type="button"
                className={selectedCategory === item.name ? "primary" : "ghost"}
                onClick={() => setSelectedCategory(item.name)}
              >
                {item.name} ({item.count})
              </button>
            ))}
          </div>
        )}
        {loading && <p className="muted">Loading posts...</p>}
        {error && <p style={{ color: "#d62828" }}>{error}</p>}

        <div className="grid grid-two">
          {filteredPosts.map((post) => {
            const displayAuthor =
              post.authorName === "Unknown" && user?.id === post.authorId ? user.name : post.authorName;

            return (
              <article key={post.id} className="card" style={{ boxShadow: "none", border: "1px solid #edf0f4" }}>
                <h3 style={{ marginTop: 0 }}>{post.title}</h3>
                <p className="muted">by {displayAuthor}</p>
                <p className="muted">Category: {post.category || "Uncategorized"}</p>
                <p>{post.excerpt}</p>
                <p className="muted">
                  Likes: {post.likesCount || 0} | Comments: {(post.comments || []).length}
                </p>
                <Link href={`/posts/${post.id}`} style={{ color: "#0a9396", fontWeight: 600 }}>
                  Read more
                </Link>
              </article>
            );
          })}
        </div>

        {!loading && filteredPosts.length === 0 && <p className="muted">No posts in this category yet.</p>}
      </section>
    </main>
  );
}
