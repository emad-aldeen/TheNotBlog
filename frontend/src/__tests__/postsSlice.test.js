import { describe, expect, it } from "vitest";
import postsReducer, {
  addComment,
  clearCurrentPost,
  createPost,
  deletePost,
  getCategories,
  getCategoryStats,
  getMyPosts,
  getPost,
  getPosts,
  removeComment,
  toggleLike,
  updatePost,
} from "../store/slices/postsSlice";

const base = {
  posts: [],
  myPosts: [],
  currentPost: null,
  categories: [],
  categoryStats: [],
  loading: false,
  error: null,
  fieldErrors: {},
};

describe("postsSlice", () => {
  it("clears current post", () => {
    const state = { ...base, currentPost: { id: "p1", title: "Title" } };
    expect(postsReducer(state, clearCurrentPost()).currentPost).toBeNull();
  });

  it("getPosts.pending sets loading", () => {
    const next = postsReducer(base, { type: getPosts.pending.type });
    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
  });

  it("getPosts.fulfilled sets posts", () => {
    const posts = [{ id: "p1" }, { id: "p2" }];
    const next = postsReducer(base, { type: getPosts.fulfilled.type, payload: posts });
    expect(next.posts).toEqual(posts);
    expect(next.loading).toBe(false);
  });

  it("getPosts.rejected sets error", () => {
    const next = postsReducer(base, { type: getPosts.rejected.type, error: { message: "fail" } });
    expect(next.error).toBe("fail");
  });

  it("getPost.fulfilled sets currentPost", () => {
    const next = postsReducer(base, { type: getPost.fulfilled.type, payload: { id: "p1" } });
    expect(next.currentPost).toEqual({ id: "p1" });
  });

  it("getMyPosts.fulfilled sets myPosts", () => {
    const next = postsReducer(base, { type: getMyPosts.fulfilled.type, payload: [{ id: "p1" }] });
    expect(next.myPosts).toEqual([{ id: "p1" }]);
  });

  it("getCategories.fulfilled sets categories", () => {
    const next = postsReducer(base, { type: getCategories.fulfilled.type, payload: ["Tech"] });
    expect(next.categories).toEqual(["Tech"]);
  });

  it("getCategoryStats.fulfilled sets categoryStats", () => {
    const stats = [{ name: "Tech", count: 3 }];
    const next = postsReducer(base, { type: getCategoryStats.fulfilled.type, payload: stats });
    expect(next.categoryStats).toEqual(stats);
  });

  it("createPost.fulfilled prepends to posts and myPosts", () => {
    const state = { ...base, posts: [{ id: "old" }], myPosts: [{ id: "old" }] };
    const next = postsReducer(state, { type: createPost.fulfilled.type, payload: { id: "new" } });
    expect(next.posts[0]).toEqual({ id: "new" });
    expect(next.myPosts[0]).toEqual({ id: "new" });
  });

  it("createPost.rejected sets error and fieldErrors", () => {
    const next = postsReducer(base, {
      type: createPost.rejected.type,
      payload: { message: "Bad", fieldErrors: { title: "Too short" } },
    });
    expect(next.error).toBe("Bad");
    expect(next.fieldErrors.title).toBe("Too short");
  });

  it("updatePost.fulfilled updates post in posts and myPosts", () => {
    const state = { ...base, posts: [{ id: "p1", title: "Old" }], myPosts: [{ id: "p1", title: "Old" }] };
    const next = postsReducer(state, {
      type: updatePost.fulfilled.type,
      payload: { id: "p1", title: "New" },
    });
    expect(next.posts[0].title).toBe("New");
    expect(next.myPosts[0].title).toBe("New");
    expect(next.currentPost).toEqual({ id: "p1", title: "New" });
  });

  it("updatePost.rejected sets error", () => {
    const next = postsReducer(base, {
      type: updatePost.rejected.type,
      payload: { message: "Not found", fieldErrors: {} },
    });
    expect(next.error).toBe("Not found");
  });

  it("deletePost.fulfilled removes post from lists", () => {
    const state = { ...base, posts: [{ id: "p1" }], myPosts: [{ id: "p1" }] };
    const next = postsReducer(state, { type: deletePost.fulfilled.type, payload: "p1" });
    expect(next.posts).toHaveLength(0);
    expect(next.myPosts).toHaveLength(0);
  });

  it("addComment.fulfilled appends comment to currentPost", () => {
    const state = { ...base, currentPost: { id: "p1", comments: [] } };
    const next = postsReducer(state, {
      type: addComment.fulfilled.type,
      payload: { postId: "p1", comment: { id: "c1", content: "Hi" } },
    });
    expect(next.currentPost.comments).toHaveLength(1);
    expect(next.currentPost.comments[0].id).toBe("c1");
  });

  it("addComment.rejected sets error", () => {
    const next = postsReducer(base, {
      type: addComment.rejected.type,
      payload: { message: "Too short", fieldErrors: {} },
    });
    expect(next.error).toBe("Too short");
  });

  it("removeComment.fulfilled removes comment from currentPost", () => {
    const state = { ...base, currentPost: { id: "p1", comments: [{ id: "c1" }, { id: "c2" }] } };
    const next = postsReducer(state, {
      type: removeComment.fulfilled.type,
      payload: { postId: "p1", commentId: "c1" },
    });
    expect(next.currentPost.comments).toHaveLength(1);
    expect(next.currentPost.comments[0].id).toBe("c2");
  });

  it("toggleLike.fulfilled updates likesCount on posts", () => {
    const state = { ...base, posts: [{ id: "p1", likesCount: 0 }], myPosts: [], currentPost: null };
    const next = postsReducer(state, {
      type: toggleLike.fulfilled.type,
      payload: { postId: "p1", likesCount: 1, liked: true },
    });
    expect(next.posts[0].likesCount).toBe(1);
    expect(next.posts[0].likedByCurrentUser).toBe(true);
  });

  it("toggleLike.rejected sets error", () => {
    const next = postsReducer(base, {
      type: toggleLike.rejected.type,
      payload: { message: "Not found" },
    });
    expect(next.error).toBe("Not found");
  });
});
