// Centralized backend URL helpers.
// Set VITE_API_BASE_URL to your public backend origin when deploying, e.g.
// VITE_API_BASE_URL=https://petzy-backend.onrender.com

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const API_ORIGIN = rawApiBaseUrl
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

export const API_BASE_URL = `${API_ORIGIN}/api`;
export const SOCKET_URL = API_ORIGIN;

export function apiUrl(path = "") {
  if (!path) return API_BASE_URL;
  if (/^https?:\/\//i.test(path)) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

export function assetUrl(path = "") {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:")) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_ORIGIN}${normalizedPath}`;
}

export default API_BASE_URL;
