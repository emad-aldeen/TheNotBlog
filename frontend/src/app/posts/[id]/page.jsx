"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import Header from "../../../components/Header";
import {
  addComment,
  clearCurrentPost,
  getPost,
  removeComment,
  toggleLike,
} from "../../../store/slices/postsSlice";

export default function PostDetailsPage({ params }) {
  const dispatch = useDispatch();
  const { currentPost, error, fieldErrors } = useSelector((state) => state.posts);
  const { user, token } = useSelector((state) => state.auth);
  const [commentContent, setCommentContent] = useState("");
  const likedByCurrentUser = Boolean(user && (currentPost?.likedBy || []).includes(user.id));

  useEffect(() => {
    dispatch(getPost(params.id));

    return () => {
      dispatch(clearCurrentPost());
    };
  }, [dispatch, params.id]);

  const onLike = async () => {
    if (!token) {
      return;
    }

    await dispatch(toggleLike({ token, postId: params.id }));
  };

  const onAddComment = async (event) => {
    event.preventDefault();
    if (!token || !commentContent.trim()) {
      return;
    }

    const action = await dispatch(
      addComment({ token, postId: params.id, content: commentContent.trim() }),
    );

    if (action.meta.requestStatus === "fulfilled") {
      setCommentContent("");
    }
  };

  const onDeleteComment = async (commentId) => {
    if (!token) {
      return;
    }

    await dispatch(removeComment({ token, postId: params.id, commentId }));
  };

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
            <p className="muted">Category: {currentPost.category || "Uncategorized"}</p>
            <p>{currentPost.content}</p>

            <div className="row" style={{ marginTop: "1rem" }}>
              <button className="ghost" onClick={onLike} disabled={!token}>
                {likedByCurrentUser ? "Unlike" : "Like"} ({currentPost.likesCount || 0})
              </button>
              {!token && <span className="muted">Login to like and comment.</span>}
            </div>

            <section style={{ marginTop: "1rem" }}>
              <h3>Comments</h3>
              {(currentPost.comments || []).length === 0 && <p className="muted">No comments yet.</p>}

              {(currentPost.comments || []).map((comment) => {
                const canDelete =
                  user && (comment.authorId === user.id || currentPost.authorId === user.id);

                return (
                  <article key={comment.id} className="card" style={{ boxShadow: "none", border: "1px solid #edf0f4" }}>
                    <p style={{ marginTop: 0 }}>{comment.content}</p>
                    <p className="muted" style={{ marginBottom: 0 }}>
                      by {comment.authorName} at {new Date(comment.createdAt).toLocaleString()}
                    </p>
                    {canDelete && (
                      <div className="row" style={{ marginTop: "0.5rem" }}>
                        <button className="danger" onClick={() => onDeleteComment(comment.id)}>
                          Delete Comment
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}

              {token && (
                <form onSubmit={onAddComment} className="grid" style={{ marginTop: "1rem" }}>
                  <textarea
                    rows={4}
                    placeholder="Write a comment"
                    value={commentContent}
                    onChange={(event) => setCommentContent(event.target.value)}
                    required
                  />
                  {fieldErrors.content && <p style={{ color: "#d62828", margin: 0 }}>{fieldErrors.content}</p>}
                  <div className="row">
                    <button className="primary" type="submit">
                      Add Comment
                    </button>
                  </div>
                </form>
              )}
            </section>
          </article>
        )}
      </section>
    </main>
  );
}
