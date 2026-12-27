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

// Fetch an uncached token immediately before each write, including login/logout.
let csrfPending;
api.interceptors.request.use(async (config) => {
  if (config.baseURL !== "/api/" || /^(?:[a-z][a-z0-9+.-]*:|\/\/)|\\/i.test(config.url || "")) {
    throw new Error("Only same-origin API requests are allowed");
  }
  if (!["get", "head", "options"].includes((config.method || "get").toLowerCase())) {
    csrfPending ||= api.get("csrf").then(({data}) => {
      if (!/^[a-f0-9]{64}$/.test(data?.token || "")) throw new Error("Request verification unavailable");
      return data.token;
    }).finally(() => { csrfPending = undefined; });
    config.headers.set("X-CSRF-Token", await csrfPending);
  }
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
