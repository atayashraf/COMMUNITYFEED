/**
 * API client for Community Feed backend.
 *
 * Prototype auth: the username is sent in the X-Username header.
 * Set VITE_API_URL (e.g. https://my-backend.up.railway.app) when the backend
 * is on another origin; in dev the Vite proxy forwards /api to localhost:8000.
 */

const API_BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;

export const USERNAME_RE = /^[A-Za-z0-9_.-]{1,30}$/;

export function getCurrentUser() {
  let username = localStorage.getItem('username');
  if (!username || !USERNAME_RE.test(username)) {
    username = `user_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('username', username);
  }
  return username;
}

export function setCurrentUser(username) {
  localStorage.setItem('username', username);
}

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Username': getCurrentUser(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || error.detail || `Request failed (${response.status})`);
  }

  return response.status === 204 ? null : response.json();
}

// Posts
export const getPosts = () => apiRequest('/posts/');
export const createPost = content =>
  apiRequest('/posts/', { method: 'POST', body: JSON.stringify({ content }) });
export const likePost = postId => apiRequest(`/posts/${postId}/like/`, { method: 'POST' });
export const unlikePost = postId => apiRequest(`/posts/${postId}/like/`, { method: 'DELETE' });

// Comments
export const getComments = postId => apiRequest(`/posts/${postId}/comments/`);
export const createComment = (postId, content, parentId = null) =>
  apiRequest(`/posts/${postId}/comments/`, {
    method: 'POST',
    body: JSON.stringify({ content, parent_id: parentId }),
  });
export const deleteComment = commentId => apiRequest(`/comments/${commentId}/`, { method: 'DELETE' });
export const likeComment = commentId => apiRequest(`/comments/${commentId}/like/`, { method: 'POST' });
export const unlikeComment = commentId => apiRequest(`/comments/${commentId}/like/`, { method: 'DELETE' });

// Leaderboard
export const getLeaderboard = (hours = 24, limit = 5) =>
  apiRequest(`/leaderboard/?hours=${hours}&limit=${limit}`);
