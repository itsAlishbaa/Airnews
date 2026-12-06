// Shared API configuration. Set VITE_API_URL in .env if your API is hosted elsewhere.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
export const POSTS_URL = `${API_BASE_URL}/posts`;
export const UPLOAD_URL = `${API_BASE_URL}/upload`;

export function resolveImageUrl(image) {
  if (!image) return "";
  if (/^(https?:|data:|blob:)/i.test(image)) return image;
  return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

export const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80";

export function postImage(image) {
  return resolveImageUrl(image) || FALLBACK_IMAGE;
}