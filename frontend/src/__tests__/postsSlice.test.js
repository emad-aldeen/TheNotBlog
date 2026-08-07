import { describe, expect, it } from "vitest";
import postsReducer, { clearCurrentPost } from "../store/slices/postsSlice";

describe("postsSlice", () => {
  it("clears current post", () => {
    const state = {
      posts: [],
      myPosts: [],
      currentPost: { id: "p1", title: "Title" },
      loading: false,
      error: null,
    };

    const next = postsReducer(state, clearCurrentPost());
    expect(next.currentPost).toBeNull();
  });
});
