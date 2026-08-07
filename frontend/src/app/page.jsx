"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AuthPanel from "../components/AuthPanel";
import Header from "../components/Header";
import { getPosts } from "../store/slices/postsSlice";

export default function HomePage() {
  const dispatch = useDispatch();
  const { posts, loading, error } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getPosts());
  }, [dispatch]);

  return (
    <main>
      <Header />
      <AuthPanel />

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Latest Posts</h2>
        {loading && <p className="muted">Loading posts...</p>}
        {error && <p style={{ color: "#d62828" }}>{error}</p>}

        <div className="grid grid-two">
          {posts.map((post) => {
            const displayAuthor =
              post.authorName === "Unknown" && user?.id === post.authorId ? user.name : post.authorName;

            return (
              <article key={post.id} className="card" style={{ boxShadow: "none", border: "1px solid #edf0f4" }}>
                <h3 style={{ marginTop: 0 }}>{post.title}</h3>
                <p className="muted">by {displayAuthor}</p>
                <p>{post.excerpt}</p>
                <Link href={`/posts/${post.id}`} style={{ color: "#0a9396", fontWeight: 600 }}>
                  Read more
                </Link>
              </article>
            );
          })}
        </div>

        {!loading && posts.length === 0 && <p className="muted">No posts yet.</p>}
      </section>
    </main>
  );
}
