// API cold starts and SMTP delivery attempts may take longer than regular requests.
export const CONTACT_TIMEOUT_MS = 90_000;

export function isContactSubmission(config) {
  return config?.method?.toLowerCase() === "post"
    && config.url?.replace(/^\/+|\/+$/g, "") === "contacts";
}

export function assertContactResponse(response) {
  if (response.status !== 201 || !(response.data?.id || response.data?._id)) {
    throw new Error("We could not confirm your message. Please contact us by email.");
  }
  return response.data;
}

export async function submitContact(api, form) {
  const payload = Object.fromEntries(
    Object.entries(form)
      .map(([key, value]) => [key, value.trim()])
      .filter(([key, value]) => value || ["name", "email", "message"].includes(key))
  );
  // Never automatically retry a write: the first request might have been saved
  // even if its response was lost.
  const response = await api.post("/contacts", payload, { timeout: CONTACT_TIMEOUT_MS });
  return assertContactResponse(response);
}

export function contactErrorMessage(error) {
  const status = error.response?.status;
  if (status === 429) return "Too many enquiries. Please wait or contact us directly by email.";
  if (status === 400 || status === 422) {
    return error.response.data?.details?.[0]?.msg
      || error.response.data?.error || "Please check the information you entered.";
  }
  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The server is taking longer than expected. We could not confirm your message. Please contact us by email.";
  }
  if (!error.response || status >= 500) {
    return "We could not confirm your message. Your details are still here. Please try again later or email us directly.";
  }
  return "Your message could not be submitted. Please try again or email us directly.";
}

// "accepted" means the SMTP server accepted the email, not inbox delivery.
export function contactSuccessMessage(record) {
  if (record?.emailDelivery?.customer === "accepted") {
    return "Thank you! Your enquiry has been saved and your confirmation email was submitted to our mail server.";
  }
  if (record?.emailDelivery?.customer === "failed") {
    return "Your enquiry has been saved, but we could not send a confirmation email. Our team can still review your enquiry.";
  }
  return "Thank you! Your enquiry has been saved. Our team will review it.";
}
