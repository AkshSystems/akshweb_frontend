import test from "node:test";
import assert from "node:assert/strict";
import { createMailer, mailConfigurationError, smtpErrorDetails, smtpTransportOptions } from "../src/utils/mailTransport.js";
import { readMailConfig } from "../src/config.js";

const mail = { provider: "smtp", host: "smtp.example.com", user: "mailbox@example.com",
  pass: "mock-secret", fromName: "Example", fromAddress: "mailbox@example.com",
  replyTo: "contact@example.com", port: 465, secure: true };
const input = { to: "visitor@example.com", subject: "Thanks", html: "<p>Hello</p>" };
const logger = { log() {}, error() {} };

test("always selects SMTP even if obsolete variables remain", () => {
  const settings = readMailConfig({ MAIL_PROVIDER: "resend", RESEND_API_KEY: "mock", RENDER: "true" });
  assert.equal(settings.provider, "smtp");
  assert.equal("resendApiKey" in settings, false);
  assert.equal(readMailConfig({ MAIL_PORT: "465" }).secure, true);
  assert.equal(readMailConfig({ MAIL_PORT: "587" }).secure, false);
});

test("implicit TLS settings, sender and reply mailbox; reuse transporter", async () => {
  let transportCalls = 0;
  let sendCalls = 0;
  const send = createMailer({ mail, logger,
    createTransport: options => {
      transportCalls++;
      assert.equal(options.host, mail.host);
      assert.equal(options.port, 465);
      assert.equal(options.secure, true);
      assert.equal(options.requireTLS, false);
      assert.equal(options.auth.user, mail.user);
      assert.ok(options.connectionTimeout > 0);
      return { sendMail: async message => {
        sendCalls++;
        assert.deepEqual(message.from, { name: "Example", address: mail.fromAddress });
        assert.equal(message.replyTo, mail.replyTo);
        assert.equal(message.to, input.to);
        return { accepted: [input.to], messageId: "abc" };
      }};
    } });
  assert.deepEqual(await send(input), { success: true, messageId: "abc" });
  assert.equal((await send(input)).success, true);
  assert.equal(transportCalls, 1);
  assert.equal(sendCalls, 2);
});

test("port 587 requires STARTTLS", async () => {
  const send = createMailer({ mail: { ...mail, port: 587, secure: false }, logger,
    createTransport: options => {
      assert.equal(options.secure, false);
      assert.equal(options.requireTLS, true);
      return { sendMail: async () => ({ accepted: [input.to], messageId: "abc" }) };
    } });
  assert.equal((await send(input)).success, true);
});

test("incomplete or invalid settings fail before creating transport", async () => {
  for (const settings of [{ ...mail, pass: "" }, { ...mail, port: NaN },
    { ...mail, port: 465, secure: false }, { ...mail, port: 587, secure: true }]) {
    const send = createMailer({ mail: settings, logger,
      createTransport: () => assert.fail("SMTP should not connect") });
    assert.equal((await send(input)).success, false);
    assert.ok(mailConfigurationError(settings));
  }
});

test("provider rejection or missing message ID is not successful", async () => {
  for (const result of [{ accepted: [], messageId: "abc" }, { accepted: [input.to] }]) {
    const send = createMailer({ mail, logger,
      createTransport: () => ({ sendMail: async () => result }) });
    assert.equal((await send(input)).success, false);
  }
});

test("connection errors are not retried; sensitive errors are not exposed", async () => {
  let attempts = 0;
  const send = createMailer({ mail, logger,
    createTransport: () => ({ sendMail: async () => {
      attempts++;
      throw Object.assign(new Error("private email and response"), { code: "ETIMEDOUT" });
    } }) });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.match(result.error, /SMTP connection/);
  assert.doesNotMatch(result.error, /private/);
  assert.equal(attempts, 1);
});

test("auth failures have specific safe error message", async () => {
  const send = createMailer({ mail, logger,
    createTransport: () => ({ sendMail: async () => {
      throw Object.assign(new Error("secret response"), { code: "EAUTH" });
    } }) });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.match(result.error, /authentication failed/);
  assert.doesNotMatch(result.error, /secret response/);
});


test("SMTP diagnostics include safe numeric codes and command without sensitive text", async () => {
  const error = Object.assign(new Error("secret password"), {
    code: "EAUTH", responseCode: 535, command: "AUTH PLAIN",
    response: "535 5.7.8 Authentication failed for private@example.com secret password",
  });
  const safe = smtpErrorDetails(error);
  assert.deepEqual(safe, { code: "EAUTH", responseCode: 535, command: "AUTH PLAIN", enhancedStatus: "5.7.8", hint: "credentials_or_provider_policy_rejected" });
  const logs = [];
  const send = createMailer({ mail, logger: {log() {}, error(...args) { logs.push(args); }},
    createTransport: () => ({ sendMail: async () => { throw error; } }) });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.deepEqual(logs[0][1].responseCode, 535);
  assert.doesNotMatch(JSON.stringify(logs), /private@example.com|secret password/);
  assert.doesNotMatch(JSON.stringify(result), /private@example.com|secret password/);
});

test("unexpected codes and command arguments are not logged", () => {
  assert.deepEqual(smtpErrorDetails({ code: "secret", command: "AUTH PLAIN abc123", response: "private@example.com" }), { code: "UNKNOWN" });
});

test("explicit SMTP LOGIN uses TLS and one authentication attempt without changing the password", async () => {
  const settings = readMailConfig({ MAIL_HOST: "smtpout.secureserver.net", MAIL_PORT: "465",
    MAIL_USER: " mailbox@example.com ", MAIL_PASS: " exact password ",
    MAIL_FROM_ADDRESS: "mailbox@example.com", MAIL_AUTH_METHOD: " login " });
  const options = smtpTransportOptions(settings);
  assert.equal(settings.user, "mailbox@example.com");
  assert.equal(options.auth.pass, " exact password ");
  assert.equal(options.authMethod, "LOGIN");
  assert.equal(options.secure, true);
  assert.equal(options.requireTLS, false);
  assert.equal("authMethod" in smtpTransportOptions(mail), false);
  let attempts = 0;
  const send = createMailer({ mail: settings, logger, createTransport: opts => {
    assert.equal(opts.authMethod, "LOGIN");
    return { sendMail: async () => {
      attempts++;
      throw Object.assign(new Error("rejected"), {code: "EAUTH", responseCode: 535, command: "AUTH LOGIN"});
    }};
  }});
  assert.equal((await send(input)).success, false);
  assert.equal(attempts, 1);
  assert.match(mailConfigurationError({...settings, authMethod:"unsupported"}), /MAIL_AUTH_METHOD/);
});

test("STARTTLS is still mandatory when selecting an authentication method", () => {
  const options = smtpTransportOptions({...mail, port: 587, secure: false, authMethod: "LOGIN"});
  assert.equal(options.requireTLS, true);
  assert.equal(options.secure, false);
  assert.equal(options.authMethod, "LOGIN");
});
