"use client";

import { useEffect, useState } from "react";
import Header from "../../components/Header";
import PostForm from "../../components/PostForm";
import { useDispatch, useSelector } from "react-redux";
import {
  createPost,
  deletePost,
  getCategories,
  getMyPosts,
  updatePost,
} from "../../store/slices/postsSlice";

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const { myPosts, error, fieldErrors, categories } = useSelector((state) => state.posts);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (token) {
      dispatch(getMyPosts(token));
    }
    dispatch(getCategories());
  }, [dispatch, token]);

  if (!user || !token) {
    return (
      <main>
        <Header />
        <section className="card">
          <h2>Dashboard</h2>
          <p className="muted">Please log in from the home page to manage posts.</p>
        </section>
      </main>
    );
  }

  const onCreate = async (form) => {
    const action = await dispatch(createPost({ token, data: form }));
    const isSuccess = action.meta.requestStatus === "fulfilled";

    if (isSuccess) {
      dispatch(getCategories());
    }

    return isSuccess;
  };

  const onUpdate = async (form) => {
    if (!editing) {
      return false;
    }
    const action = await dispatch(updatePost({ token, postId: editing.id, data: form }));
    const isSuccess = action.meta.requestStatus === "fulfilled";

    if (isSuccess) {
      setEditing(null);
      dispatch(getCategories());
    }

    return isSuccess;
  };

  const onDelete = async (postId) => {
    await dispatch(deletePost({ token, postId }));
  };

  return (
    <main>
      <Header />

      <section style={{ marginBottom: "1rem" }}>
        <h2>{editing ? "Edit Post" : "Create Post"}</h2>
        <PostForm
          initialValue={editing}
          categories={categories}
          onSubmit={editing ? onUpdate : onCreate}
          submitText={editing ? "Update Post" : "Create Post"}
          onCancel={editing ? () => setEditing(null) : undefined}
          fieldErrors={fieldErrors}
        />
        {error && Object.keys(fieldErrors).length === 0 && (
          <p style={{ color: "#d62828" }}>{error}</p>
        )}
        {categories.length > 0 && (
          <p className="muted" style={{ marginTop: "0.6rem" }}>
            Existing categories: {categories.join(", ")}
          </p>
        )}
      </section>

      <section className="card">
        <h3>Your Posts</h3>
        {error && Object.keys(fieldErrors).length === 0 && (
          <p style={{ color: "#d62828" }}>{error}</p>
        )}
        {myPosts.length === 0 && <p className="muted">You have not published any posts yet.</p>}

        <div className="grid">
          {myPosts.map((post) => (
            <article key={post.id} className="card" style={{ boxShadow: "none", border: "1px solid #edf0f4" }}>
              <h4 style={{ margin: 0 }}>{post.title}</h4>
              <p className="muted" style={{ marginTop: "0.4rem" }}>
                Updated {new Date(post.updatedAt).toLocaleString()}
              </p>
              <p>{post.excerpt}</p>
              <div className="row">
                <button className="ghost" onClick={() => setEditing(post)}>
                  Edit
                </button>
                <button className="danger" onClick={() => onDelete(post.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
