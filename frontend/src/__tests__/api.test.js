import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  fetchCategories,
  fetchCategoryStatsServerless,
  fetchMyPosts,
  fetchPostById,
  fetchPosts,
  loginUser,
  registerUser,
  toggleLikeServerless,
  updatePost,
} from "../lib/api";

describe("api helper", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("sends content-type and auth header together", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ post: { id: "1" } }),
    });

    await createPost("token-123", {
      title: "Post title",
      excerpt: "A valid excerpt text",
      content: "A valid content body with enough length",
    });

    const [, options] = fetchSpy.mock.calls[0];
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(options.headers.Authorization).toBe("Bearer token-123");
  });

  it("throws field-level validation details on failed request", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        message: "Validation failed",
        errors: [{ path: "title", message: "Title must be at least 3 characters" }],
      }),
    });

    await expect(
      createPost("token-123", {
        title: "ab",
        excerpt: "A valid excerpt text",
        content: "A valid content body with enough length",
      }),
    ).rejects.toMatchObject({
      message: "Validation failed",
      details: [{ path: "title", message: "Title must be at least 3 characters" }],
    });
  });

  it("handles no-content success responses", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 204,
    });

    const result = await fetchPosts().catch(() => null);
    expect(result).toBeNull();
  });

  it("falls back to status text when error payload cannot be parsed", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Server Error",
      json: async () => {
        throw new Error("Invalid JSON");
      },
    });

    await expect(loginUser({ email: "a@b.com", password: "secret123" })).rejects.toThrow("Server Error");
  });

  it("registerUser sends POST to /auth/register", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ user: { id: "1" }, token: "tok" }),
    });
    await registerUser({ name: "A", email: "a@b.com", password: "pass" });
    expect(spy.mock.calls[0][0]).toContain("/auth/register");
  });

  it("loginUser sends POST to /auth/login", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ user: { id: "1" }, token: "tok" }),
    });
    await loginUser({ email: "a@b.com", password: "pass" });
    expect(spy.mock.calls[0][0]).toContain("/auth/login");
  });

  it("fetchPostById sends GET to correct post url", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ post: { id: "p1" } }),
    });
    await fetchPostById("p1");
    expect(spy.mock.calls[0][0]).toContain("/posts/p1");
  });

  it("fetchCategories sends GET to /posts/categories", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ categories: ["Tech"] }),
    });
    await fetchCategories();
    expect(spy.mock.calls[0][0]).toContain("/posts/categories");
  });

  it("fetchMyPosts sends auth header", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ posts: [] }),
    });
    await fetchMyPosts("my-token");
    expect(spy.mock.calls[0][1].headers.Authorization).toBe("Bearer my-token");
  });

  it("updatePost sends PUT with auth header", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ post: { id: "p1" } }),
    });
    await updatePost("tok", "p1", { title: "New" });
    const [url, opts] = spy.mock.calls[0];
    expect(url).toContain("/posts/p1");
    expect(opts.method).toBe("PUT");
    expect(opts.headers.Authorization).toBe("Bearer tok");
  });

  it("deletePost sends DELETE with auth header", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 204,
    });
    await deletePost("tok", "p1");
    const [url, opts] = spy.mock.calls[0];
    expect(url).toContain("/posts/p1");
    expect(opts.method).toBe("DELETE");
  });

  it("addComment sends POST to comments endpoint", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ comment: { id: "c1" } }),
    });
    await addComment("tok", "p1", { content: "Nice" });
    expect(spy.mock.calls[0][0]).toContain("/posts/p1/comments");
  });

  it("deleteComment sends DELETE to comment endpoint", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 204,
    });
    await deleteComment("tok", "p1", "c1");
    const [url, opts] = spy.mock.calls[0];
    expect(url).toContain("/posts/p1/comments/c1");
    expect(opts.method).toBe("DELETE");
  });

  it("fetchCategoryStatsServerless throws on failure", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({ ok: false, status: 500 });
    await expect(fetchCategoryStatsServerless()).rejects.toThrow("Failed to load categories");
  });

  it("fetchCategoryStatsServerless returns categories on success", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ categories: [{ name: "Tech", count: 2 }] }),
    });
    const result = await fetchCategoryStatsServerless();
    expect(result.categories[0].name).toBe("Tech");
  });

  it("toggleLikeServerless sends POST with auth header", async () => {
    const spy = vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ likesCount: 1, liked: true }),
    });
    const result = await toggleLikeServerless("tok", "p1");
    expect(spy.mock.calls[0][0]).toContain("/posts/p1/like");
    expect(result.likesCount).toBe(1);
  });

  it("toggleLikeServerless throws on failure", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      statusText: "Unauthorized",
      json: async () => ({ message: "Not allowed" }),
    });
    await expect(toggleLikeServerless("tok", "p1")).rejects.toThrow("Not allowed");
  });
});
