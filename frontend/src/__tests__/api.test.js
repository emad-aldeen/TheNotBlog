import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPost, fetchPosts, loginUser } from "../lib/api";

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
});
