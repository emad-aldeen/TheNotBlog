"use client";

import React from "react";
import { useEffect, useState } from "react";

const defaultForm = {
  title: "",
  excerpt: "",
  content: "",
  category: "",
};

export default function PostForm({
  initialValue,
  categories = [],
  onSubmit,
  submitText = "Save Post",
  onCancel,
  busy = false,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(defaultForm);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => {
    const nextForm = {
      ...defaultForm,
      ...(initialValue || {}),
      category: (initialValue?.category || "").trim(),
    };

    const hasExistingCategory = categories.some(
      (category) => category.toLowerCase() === nextForm.category.toLowerCase(),
    );

    setForm(nextForm);
    setIsAddingCategory(Boolean(nextForm.category) && !hasExistingCategory);
    setNewCategory(Boolean(nextForm.category) && !hasExistingCategory ? nextForm.category : "");
  }, [initialValue, categories]);

  const submit = async (event) => {
    event.preventDefault();
    const normalizedCategory = form.category.trim();
    const payload = {
      ...form,
      ...(normalizedCategory ? { category: normalizedCategory } : {}),
    };

    if (!normalizedCategory) {
      delete payload.category;
    }

    const success = await onSubmit(payload);
    if (!initialValue && success) {
      setForm(defaultForm);
      setIsAddingCategory(false);
      setNewCategory("");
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
      <select
        value={isAddingCategory ? "__new__" : form.category}
        onChange={(event) => {
          const value = event.target.value;

          if (value === "__new__") {
            setIsAddingCategory(true);
            setForm((prev) => ({ ...prev, category: newCategory.trim() }));
            return;
          }

          setIsAddingCategory(false);
          setNewCategory("");
          setForm((prev) => ({ ...prev, category: value }));
        }}
      >
        <option value="" disabled>
          Select category
        </option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
        <option value="__new__">+ Add new category</option>
      </select>
      {isAddingCategory && (
        <input
          placeholder="Enter new category"
          value={newCategory}
          onChange={(event) => {
            const value = event.target.value;
            setNewCategory(value);
            setForm((prev) => ({ ...prev, category: value }));
          }}
          required
        />
      )}
      {fieldErrors.category && <p style={{ color: "#d62828", margin: 0 }}>{fieldErrors.category}</p>}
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
