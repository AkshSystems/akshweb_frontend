import test from "node:test";
import assert from "node:assert/strict";
import { createContactThrottle } from "../src/middleware/contactThrottle.js";

test("limits repeated recipients case-insensitively and resets after window", () => {
  let now = 0;
  const throttle = createContactThrottle({now: () => now, windowMs: 1000, perRecipient: 2, total: 3});
  const tryEmail = email => {
    let status;
    const res = {set() {}, status(code) { status = code; return this; }, json() {}};
    throttle({body:{email}}, res, () => {status = 200;});
    return status;
  };
  assert.equal(tryEmail("a@example.com"), 200);
  assert.equal(tryEmail("A@example.com"), 200);
  assert.equal(tryEmail("a@example.com"), 429);
  assert.equal(tryEmail("b@example.com"), 200);
  assert.equal(tryEmail("c@example.com"), 429);
  now = 1001;
  assert.equal(tryEmail("a@example.com"), 200);
});
