import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  addComment as addCommentApi,
  createPost as createPostApi,
  deleteComment as deleteCommentApi,
  deletePost as deletePostApi,
  fetchCategoryStatsServerless,
  fetchCategories,
  fetchMyPosts,
  fetchPostById,
  fetchPosts,
  toggleLikeServerless,
  updatePost as updatePostApi,
} from "../../lib/api";

function parseFieldErrors(details) {
  if (!Array.isArray(details)) {
    return {};
  }

  return details.reduce((acc, item) => {
    if (item?.path && item?.message) {
      acc[item.path] = item.message;
    }
    return acc;
  }, {});
}

const initialState = {
  posts: [],
  myPosts: [],
  currentPost: null,
  categories: [],
  categoryStats: [],
  loading: false,
  error: null,
  fieldErrors: {},
};

export const getPosts = createAsyncThunk("posts/getPosts", async () => {
  const response = await fetchPosts();
  return response.posts;
});

export const getPost = createAsyncThunk("posts/getPost", async (postId) => {
  const response = await fetchPostById(postId);
  return response.post;
});

export const getMyPosts = createAsyncThunk("posts/getMyPosts", async (token) => {
  const response = await fetchMyPosts(token);
  return response.posts;
});

export const getCategories = createAsyncThunk("posts/getCategories", async () => {
  const response = await fetchCategories();
  return response.categories;
});

export const getCategoryStats = createAsyncThunk("posts/getCategoryStats", async () => {
  const response = await fetchCategoryStatsServerless();
  return response.categories;
});

export const createPost = createAsyncThunk(
  "posts/createPost",
  async ({ token, data }, { rejectWithValue }) => {
    try {
      const response = await createPostApi(token, data);
      return response.post;
    } catch (error) {
      return rejectWithValue({
        message: error.message || "Failed to create post",
        fieldErrors: parseFieldErrors(error.details),
      });
    }
  },
);

export const updatePost = createAsyncThunk(
  "posts/updatePost",
  async ({ token, postId, data }, { rejectWithValue }) => {
    try {
      const response = await updatePostApi(token, postId, data);
      return response.post;
    } catch (error) {
      return rejectWithValue({
        message: error.message || "Failed to update post",
        fieldErrors: parseFieldErrors(error.details),
      });
    }
  },
);

export const deletePost = createAsyncThunk("posts/deletePost", async ({ token, postId }) => {
  await deletePostApi(token, postId);
  return postId;
});

export const addComment = createAsyncThunk(
  "posts/addComment",
  async ({ token, postId, content }, { rejectWithValue }) => {
    try {
      const response = await addCommentApi(token, postId, { content });
      return { postId, comment: response.comment };
    } catch (error) {
      return rejectWithValue({
        message: error.message || "Failed to add comment",
        fieldErrors: parseFieldErrors(error.details),
      });
    }
  },
);

export const removeComment = createAsyncThunk(
  "posts/removeComment",
  async ({ token, postId, commentId }) => {
    await deleteCommentApi(token, postId, commentId);
    return { postId, commentId };
  },
);

export const toggleLike = createAsyncThunk(
  "posts/toggleLike",
  async ({ token, postId }, { rejectWithValue }) => {
    try {
      const response = await toggleLikeServerless(token, postId);
      return { postId, ...response };
    } catch (error) {
      return rejectWithValue({ message: error.message || "Failed to toggle like" });
    }
  },
);

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    clearCurrentPost(state) {
      state.currentPost = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(getPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch posts";
      })
      .addCase(getPost.fulfilled, (state, action) => {
        state.currentPost = action.payload;
      })
      .addCase(getMyPosts.fulfilled, (state, action) => {
        state.myPosts = action.payload;
      })
      .addCase(getCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(getCategoryStats.fulfilled, (state, action) => {
        state.categoryStats = action.payload;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.error = null;
        state.fieldErrors = {};
        state.myPosts = [action.payload, ...state.myPosts];
        state.posts = [action.payload, ...state.posts];
      })
      .addCase(createPost.rejected, (state, action) => {
        state.error = action.payload?.message || action.error.message || "Failed to create post";
        state.fieldErrors = action.payload?.fieldErrors || {};
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.error = null;
        state.fieldErrors = {};
        state.myPosts = state.myPosts.map((post) =>
          post.id === action.payload.id ? action.payload : post,
        );
        state.posts = state.posts.map((post) => (post.id === action.payload.id ? action.payload : post));
        state.currentPost = action.payload;
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.error = action.payload?.message || action.error.message || "Failed to update post";
        state.fieldErrors = action.payload?.fieldErrors || {};
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.myPosts = state.myPosts.filter((post) => post.id !== action.payload);
        state.posts = state.posts.filter((post) => post.id !== action.payload);
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.error = null;
        state.fieldErrors = {};
        if (state.currentPost?.id === action.payload.postId) {
          const comments = state.currentPost.comments || [];
          state.currentPost.comments = [...comments, action.payload.comment];
        }
      })
      .addCase(addComment.rejected, (state, action) => {
        state.error = action.payload?.message || action.error.message || "Failed to add comment";
        state.fieldErrors = action.payload?.fieldErrors || {};
      })
      .addCase(removeComment.fulfilled, (state, action) => {
        if (state.currentPost?.id === action.payload.postId) {
          state.currentPost.comments = (state.currentPost.comments || []).filter(
            (comment) => comment.id !== action.payload.commentId,
          );
        }
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        const applyLikeState = (post) => {
          if (!post || post.id !== action.payload.postId) {
            return post;
          }

          return {
            ...post,
            likesCount: action.payload.likesCount,
            likedByCurrentUser: action.payload.liked,
          };
        };

        state.posts = state.posts.map(applyLikeState);
        state.myPosts = state.myPosts.map(applyLikeState);
        state.currentPost = applyLikeState(state.currentPost);
      })
      .addCase(toggleLike.rejected, (state, action) => {
        state.error = action.payload?.message || action.error.message || "Failed to toggle like";
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("posts/") &&
          action.type.endsWith("/rejected") &&
          action.type !== "posts/createPost/rejected" &&
          action.type !== "posts/updatePost/rejected" &&
          action.type !== "posts/addComment/rejected" &&
          action.type !== "posts/toggleLike/rejected",
        (state, action) => {
          state.error = action.error.message || "Post operation failed";
          state.loading = false;
        },
      );
  },
});

export const { clearCurrentPost } = postsSlice.actions;
export default postsSlice.reducer;
