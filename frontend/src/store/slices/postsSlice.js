import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createPost as createPostApi,
  deletePost as deletePostApi,
  fetchMyPosts,
  fetchPostById,
  fetchPosts,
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
      .addMatcher(
        (action) =>
          action.type.startsWith("posts/") &&
          action.type.endsWith("/rejected") &&
          action.type !== "posts/createPost/rejected" &&
          action.type !== "posts/updatePost/rejected",
        (state, action) => {
          state.error = action.error.message || "Post operation failed";
          state.loading = false;
        },
      );
  },
});

export const { clearCurrentPost } = postsSlice.actions;
export default postsSlice.reducer;
