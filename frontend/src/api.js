/**
 * API client for Community Feed backend.
 *
 * Auth: token from /auth/login or /auth/register, sent as `Authorization: Token <key>`.
 * Set VITE_API_URL (e.g. https://my-backend.up.railway.app) when the backend
 * is on another origin; in dev the Vite proxy forwards /api to localhost:8000.
 */

const API_BASE = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;
const TOKEN_KEY = 'authToken';

export const AUTH_EXPIRED_EVENT = 'auth:expired';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = token =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // per-field validation errors, e.g. { password: [...] }
  }
}

function errorFromBody(body, status) {
  if (body.error || body.detail) return new ApiError(body.error || body.detail, status);
  const fields = {};
  for (const [key, value] of Object.entries(body)) {
    fields[key] = Array.isArray(value) ? value.join(' ') : String(value);
  }
  const first = Object.values(fields)[0];
  return new ApiError(first || `Request failed (${status})`, status, fields);
}

async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Token ${token}` }),
      ...options.headers,
    },
  });

  if (response.status === 401 && token) {
    // Token revoked or expired: sign out everywhere
    setToken(null);
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw errorFromBody(body, response.status);
  }

  return response.status === 204 ? null : response.json();
}

const send = (method, endpoint, body) =>
  apiRequest(endpoint, { method, ...(body !== undefined && { body: JSON.stringify(body) }) });

// Auth
async function startSession(endpoint, username, password) {
  const { token, user } = await send('POST', endpoint, { username, password });
  setToken(token);
  return user;
}
export const register = (username, password) => startSession('/auth/register/', username, password);
export const login = (username, password) => startSession('/auth/login/', username, password);
export async function logout() {
  try {
    await send('POST', '/auth/logout/');
  } finally {
    setToken(null);
  }
}
export const getMe = () => apiRequest('/auth/me/');

// Posts
export const getPosts = (cursor = null) =>
  apiRequest(`/posts/${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ''}`);
export const createPost = content => send('POST', '/posts/', { content });
export const updatePost = (postId, content) => send('PATCH', `/posts/${postId}/`, { content });
export const deletePost = postId => send('DELETE', `/posts/${postId}/`);
export const likePost = postId => send('POST', `/posts/${postId}/like/`);
export const unlikePost = postId => send('DELETE', `/posts/${postId}/like/`);

// Comments
export const getComments = postId => apiRequest(`/posts/${postId}/comments/`);
export const createComment = (postId, content, parentId = null) =>
  send('POST', `/posts/${postId}/comments/`, { content, parent_id: parentId });
export const deleteComment = commentId => send('DELETE', `/comments/${commentId}/`);
export const likeComment = commentId => send('POST', `/comments/${commentId}/like/`);
export const unlikeComment = commentId => send('DELETE', `/comments/${commentId}/like/`);

// Leaderboard
export const getLeaderboard = (hours = 24, limit = 5) =>
  apiRequest(`/leaderboard/?hours=${hours}&limit=${limit}`);

/** Extract the cursor token from a paginated response's `next` URL. */
export function cursorFrom(nextUrl) {
  if (!nextUrl) return null;
  return new URL(nextUrl, window.location.origin).searchParams.get('cursor');
}
