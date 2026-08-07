"use client";

import React from "react";
import { useEffect, useState } from "react";

const defaultForm = {
  title: "",
  excerpt: "",
  content: "",
};

export default function PostForm({
  initialValue,
  onSubmit,
  submitText = "Save Post",
  onCancel,
  busy = false,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    setForm(initialValue || defaultForm);
  }, [initialValue]);

  const submit = async (event) => {
    event.preventDefault();
    const success = await onSubmit(form);
    if (!initialValue && success) {
      setForm(defaultForm);
    }
  };

  return (
    <form onSubmit={submit} className="grid card">
      <input
        placeholder="Title"
        value={form.title}
        onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
        required
      />
      {fieldErrors.title && <p style={{ color: "#d62828", margin: 0 }}>{fieldErrors.title}</p>}
      <input
        placeholder="Excerpt"
        value={form.excerpt}
        onChange={(event) => setForm((prev) => ({ ...prev, excerpt: event.target.value }))}
        required
      />
      {fieldErrors.excerpt && <p style={{ color: "#d62828", margin: 0 }}>{fieldErrors.excerpt}</p>}
      <textarea
        rows={7}
        placeholder="Content"
        value={form.content}
        onChange={(event) => setForm((prev) => ({ ...prev, content: event.target.value }))}
        required
      />
      {fieldErrors.content && <p style={{ color: "#d62828", margin: 0 }}>{fieldErrors.content}</p>}
      <div className="row">
        <button className="primary" type="submit" disabled={busy}>
          {busy ? "Saving..." : submitText}
        </button>
        {onCancel && (
          <button className="ghost" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
