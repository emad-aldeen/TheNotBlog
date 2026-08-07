import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PostForm from "../components/PostForm";

afterEach(() => {
  cleanup();
});

describe("PostForm", () => {
  it("shows inline field errors", () => {
    render(
      <PostForm
        onSubmit={vi.fn()}
        fieldErrors={{
          title: "Title is invalid",
          excerpt: "Excerpt is invalid",
          content: "Content is invalid",
        }}
      />,
    );

    expect(screen.getByText("Title is invalid")).toBeInTheDocument();
    expect(screen.getByText("Excerpt is invalid")).toBeInTheDocument();
    expect(screen.getByText("Content is invalid")).toBeInTheDocument();
  });

  it("does not reset fields when submit fails", async () => {
    const onSubmit = vi.fn().mockResolvedValue(false);

    const view = render(<PostForm onSubmit={onSubmit} />);

    fireEvent.change(view.getByPlaceholderText("Title"), { target: { value: "My title" } });
    fireEvent.change(view.getByPlaceholderText("Excerpt"), { target: { value: "A valid excerpt text" } });
    fireEvent.change(view.getByPlaceholderText("Content"), {
      target: { value: "A valid content body with enough length" },
    });

    fireEvent.submit(view.getByRole("button", { name: "Save Post" }));

    await view.findByDisplayValue("My title");
    expect(onSubmit).toHaveBeenCalled();
  });

  it("resets fields after successful create submit", async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);

    const view = render(<PostForm onSubmit={onSubmit} />);

    fireEvent.change(view.getByPlaceholderText("Title"), { target: { value: "My title" } });
    fireEvent.change(view.getByPlaceholderText("Excerpt"), { target: { value: "A valid excerpt text" } });
    fireEvent.change(view.getByPlaceholderText("Content"), {
      target: { value: "A valid content body with enough length" },
    });

    fireEvent.submit(view.getByRole("button", { name: "Save Post" }));

    await waitFor(() => {
      expect(view.getByPlaceholderText("Title")).toHaveValue("");
      expect(view.getByPlaceholderText("Excerpt")).toHaveValue("");
      expect(view.getByPlaceholderText("Content")).toHaveValue("");
    });
    expect(onSubmit).toHaveBeenCalled();
  });
});
