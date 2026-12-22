// A small process-local safeguard; use a distributed CAPTCHA/rate limiter for
// multi-instance production workloads. Fixed windows prevent unbounded memory.
export function createContactThrottle({ now = Date.now, windowMs = 600_000, perRecipient = 3, total = 60 } = {}) {
  let start = now();
  let count = 0;
  let recipients = new Map();
  return (req, res, next) => {
    const time = now();
    if (time - start >= windowMs) {
      start = time;
      count = 0;
      recipients = new Map();
    }
    const recipient = req.body.email.trim().toLowerCase();
    const previous = recipients.get(recipient) || 0;
    if (count >= total || previous >= perRecipient) {
      res.set("Retry-After", String(Math.max(1, Math.ceil((start + windowMs - time) / 1000))));
      return res.status(429).json({ error: "Too many enquiries. Please wait or contact us directly by email." });
    }
    count++;
    recipients.set(recipient, previous + 1);
    next();
  };
}
export const contactThrottle = createContactThrottle();
