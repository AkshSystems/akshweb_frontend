import axios from "axios";
import { CONTACT_TIMEOUT_MS, contactErrorMessage, isContactSubmission, assertContactResponse } from "./contact.js";

// Remove legacy bearer credentials; all admin sessions now use HttpOnly cookies.
if(typeof window!=="undefined")try{window.localStorage.removeItem("admin_token");}catch{}
// The frontend and API share one origin in development and production.
// Do not allow a stale build-time external API URL to redirect submissions.
const api = axios.create({
  baseURL: "/api/",
  headers: { "Content-Type": "application/json", "X-Aksh-Request": "1" },
  timeout: 30_000,
});

api.interceptors.request.use((config) => {
  // Contact writes may encounter an API cold start or SMTP submission delay. Do not retry writes.
  if (isContactSubmission(config)) {
    config.timeout = CONTACT_TIMEOUT_MS;
    return config;
  }
  return config;
});

api.interceptors.response.use((response) => {
  if (isContactSubmission(response.config)) assertContactResponse(response);
  return response;
}, (error) => {
  if (isContactSubmission(error.config)) error.message = contactErrorMessage(error);
  return Promise.reject(error);
});

export { api };
