import test from "node:test";
import assert from "node:assert/strict";
import { submitContact, contactErrorMessage, CONTACT_TIMEOUT_MS, isContactSubmission } from "../src/services/contact.js";

test("submits trimmed payload once with cold-start timeout", async () => {
  let attempts = 0;
  const api = { post: async (url, payload, options) => {
    attempts++;
    assert.equal(url, "/contacts");
    assert.deepEqual(payload, { name: "Test", email: "test@example.com", message: "Hello" });
    assert.equal(options.timeout, CONTACT_TIMEOUT_MS);
    return { status: 201, data: { id: "example" } };
  }};
  assert.deepEqual(await submitContact(api, { name: " Test ", email: " test@example.com ", message: " Hello ", subject: " " }), { id: "example" });
  assert.equal(attempts, 1);
});

test("does not accept SPA HTML or missing record as success", async () => {
  for (const response of [{ status: 200, data: "<html>" }, { status: 201, data: {} }]) {
    await assert.rejects(submitContact({ post: async () => response }, { name: "Test" }), /could not confirm/);
  }
});

test("does not retry an ambiguous failed write", async () => {
  let attempts = 0;
  await assert.rejects(submitContact({ post: async () => { attempts++; throw new Error("network failure"); } }, { name: "Test" }));
  assert.equal(attempts, 1);
});

test("gives helpful messages for validation, timeout, and service failure", () => {
  assert.equal(contactErrorMessage({ response: { status: 400, data: { details: [{ msg: "email must be valid" }] } } }), "email must be valid");
  assert.match(contactErrorMessage({ code: "ECONNABORTED" }), /longer than expected/);
  assert.match(contactErrorMessage({ response: { status: 503, data: {} } }), /could not confirm/);
});

test("only the public contact POST gets the extended timeout", () => {
  assert.equal(isContactSubmission({ method: "post", url: "/contacts" }), true);
  assert.equal(isContactSubmission({ method: "POST", url: "contacts/" }), true);
  assert.equal(isContactSubmission({ method: "get", url: "/contacts" }), false);
  assert.equal(isContactSubmission({ method: "post", url: "/contacts/abc/reply" }), false);
  assert.equal(isContactSubmission(undefined), false);
});

test("saved enquiry status distinguishes SMTP acceptance from failure", async () => {
  const { contactSuccessMessage } = await import("../src/services/contact.js");
  assert.match(contactSuccessMessage({emailDelivery:{customer:"accepted"}}), /submitted to our mail server/);
  assert.match(contactSuccessMessage({emailDelivery:{customer:"failed"}}), /could not send a confirmation email/);
  assert.match(contactSuccessMessage({}), /enquiry has been saved/);
});
