"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import Header from "../../../components/Header";
import { clearCurrentPost, getPost } from "../../../store/slices/postsSlice";

export default function PostDetailsPage({ params }) {
  const dispatch = useDispatch();
  const { currentPost, error } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getPost(params.id));

    return () => {
      dispatch(clearCurrentPost());
    };
  }, [dispatch, params.id]);

  return (
    <main>
      <Header />
      <section className="card">
        <Link href="/" style={{ color: "#0a9396", fontWeight: 600 }}>
          Back to posts
        </Link>

        {error && <p style={{ color: "#d62828" }}>{error}</p>}
        {!currentPost && !error && <p className="muted">Loading post...</p>}

        {currentPost && (
          <article>
            <h1>{currentPost.title}</h1>
            <p className="muted">
              by {currentPost.authorName === "Unknown" && user?.id === currentPost.authorId
                ? user.name
                : currentPost.authorName}
            </p>
            <p>{currentPost.content}</p>
          </article>
        )}
      </section>
    </main>
  );
}
