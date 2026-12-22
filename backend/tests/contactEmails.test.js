import test from "node:test";
import assert from "node:assert/strict";
import { deliverContactEmails } from "../src/utils/contactEmails.js";

const doc = {
  id: "test-id", name: "Test <script>", email: "visitor@example.com",
  phone: "123", subject: "Project <img>", message: "<b>Private enquiry</b>",
};
const mail = {
  fromAddress: "mailbox@example.com", replyTo: "reply@example.com",
  notifyTo: "company@example.com",
};
const logger = { error() {} };

test("both customer and company messages are awaited with correct reply-to", async () => {
  const messages = [];
  let finished = 0;
  const result = await deliverContactEmails({ doc, mail, logger, sendMail: async message => {
    messages.push(message);
    await new Promise(resolve => setTimeout(resolve, 5));
    finished++;
    return { success: true };
  }});
  assert.equal(finished, 2);
  assert.deepEqual(result, { customer: "accepted", company: "accepted" });
  assert.equal(messages[0].to, doc.email);
  assert.equal(messages[0].replyTo, mail.replyTo);
  assert.doesNotMatch(messages[0].html, /Private enquiry|<script>|visitor@example.com/);
  assert.equal(messages[1].to, mail.notifyTo);
  assert.equal(messages[1].replyTo, doc.email);
  assert.match(messages[1].html, /&lt;b&gt;Private enquiry&lt;\/b&gt;/);
  assert.doesNotMatch(messages[1].html, /<script>|<img>/);
  assert.match(messages[1].html, /test-id/);
});

test("failure of either email does not hide success of the other", async () => {
  for (const failed of ["customer", "company"]) {
    const result = await deliverContactEmails({ doc, mail, logger, sendMail: async message => {
      if (message.to === (failed === "customer" ? doc.email : mail.notifyTo)) {
        throw new Error("secret SMTP failure");
      }
      return { success: true };
    }});
    assert.equal(result[failed], "failed");
    assert.equal(result[failed === "customer" ? "company" : "customer"], "accepted");
  }
});

test("company recipient defaults to sender, and transport-declared failures stay failures", async () => {
  const targets = [];
  const result = await deliverContactEmails({
    doc, mail: { fromAddress: mail.fromAddress }, logger,
    sendMail: async message => { targets.push(message.to); return { success: false }; },
  });
  assert.deepEqual(targets, [doc.email, mail.fromAddress]);
  assert.deepEqual(result, { customer: "failed", company: "failed" });
});
