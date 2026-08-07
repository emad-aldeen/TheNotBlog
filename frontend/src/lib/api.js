const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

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
