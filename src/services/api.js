import axios from "axios";

const TOKEN_KEY = "admin_token";

export function getApiBaseUrl() {
  const url = import.meta.env.VITE_API_URL;
  if (!url) {
    console.warn("VITE_API_URL is not set");
    return process.env.VITE_API_URL;
  }
  return url.replace(/\/$/, "");
}

/** Axios instance: `baseURL` includes `/api/` prefix with trailing slash */
const api = axios.create({
  baseURL: `${getApiBaseUrl()}/api/`,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log(`[API] SUCCESS ${response.config.method?.toUpperCase()} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`[API] ERROR ${error.config?.method?.toUpperCase()} ${error.config?.url}:`, error.message, error.response?.data);
    return Promise.reject(error);
  }
);

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export { api };
