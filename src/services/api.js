import axios from "axios";
import { CONTACT_TIMEOUT_MS, contactErrorMessage, isContactSubmission, assertContactResponse } from "./contact.js";

const TOKEN_KEY = "admin_token";
// The frontend and API share one origin in development and production.
// Do not allow a stale build-time external API URL to redirect submissions.
const api = axios.create({
  baseURL: "/api/",
  headers: { "Content-Type": "application/json" },
  timeout: 30_000,
});

api.interceptors.request.use((config) => {
  // Contact writes may encounter an API cold start or SMTP submission delay. Do not retry writes.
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
