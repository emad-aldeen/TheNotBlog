const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function getServerlessBase() {
  return "";
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Request failed";
    let details = null;

    try {
      const payload = await response.json();
      message = payload.message || message;

      if (Array.isArray(payload.errors) && payload.errors.length > 0) {
        details = payload.errors;
      }
    } catch (_error) {
      message = response.statusText || message;
    }

    const error = new Error(message);
    if (details) {
      error.details = details;
    }
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function registerUser(data) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function loginUser(data) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function fetchPosts() {
  return request("/posts");
}

export async function fetchPostById(postId) {
  return request(`/posts/${postId}`);
}

export async function fetchCategories() {
  return request("/posts/categories");
}

export async function fetchCategoryStatsServerless() {
  const response = await fetch(`${getServerlessBase()}/api/serverless/categories`);

  if (!response.ok) {
    throw new Error("Failed to load categories");
  }

  return response.json();
}

export async function fetchMyPosts(token) {
  return request("/posts/mine", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function createPost(token, data) {
  return request("/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}

export async function updatePost(token, postId, data) {
  return request(`/posts/${postId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}

export async function deletePost(token, postId) {
  return request(`/posts/${postId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function addComment(token, postId, data) {
  return request(`/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
}

export async function deleteComment(token, postId, commentId) {
  return request(`/posts/${postId}/comments/${commentId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function toggleLikeServerless(token, postId) {
  const response = await fetch(`${getServerlessBase()}/api/serverless/posts/${postId}/like`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    let message = "Failed to toggle like";
    try {
      const payload = await response.json();
      message = payload.message || message;
    } catch (_error) {
      message = response.statusText || message;
    }
    throw new Error(message);
  }

  return response.json();
}
