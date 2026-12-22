import axios from "axios";
import { CONTACT_TIMEOUT_MS, contactErrorMessage, isContactSubmission, assertContactResponse } from "./contact.js";

const TOKEN_KEY = "admin_token";
const trimSlash = (value) => value.replace(/\/+$/, "");

export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL?.trim();
  // An unset API URL should not crash in the browser (process.env is Node-only).
  // Relative /api requests work when the frontend and API share an origin/proxy.
  return configured ? trimSlash(configured.replace(/\/api\/?$/, "")) : "";
}

const api = axios.create({
  baseURL: `${getApiBaseUrl()}/api/`,
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

api.interceptors.request.use((config) => {
  // Contact writes may encounter a sleeping service or SMTP submission delay. Do not retry writes.
  if (isContactSubmission(config)) {
    config.timeout = CONTACT_TIMEOUT_MS;
    return config;
  }
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => {
  if (isContactSubmission(response.config)) assertContactResponse(response);
  return response;
}, (error) => {
  if (isContactSubmission(error.config)) error.message = contactErrorMessage(error);
  return Promise.reject(error);
});

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export { api };
