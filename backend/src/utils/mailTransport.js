// Nodemailer SMTP transport, dependency-injected for offline testing.
export function mailConfigurationError(mail) {
  if (!mail.fromAddress) return "MAIL_FROM_ADDRESS is required.";
  if (!mail.host || !mail.user || !mail.pass ||
      mail.pass === "your_gmail_app_password_here") {
    return "SMTP settings are incomplete. Set MAIL_HOST, MAIL_USER and MAIL_PASS.";
  }
  if (!Number.isInteger(mail.port) || mail.port <= 0 || mail.port > 65535) {
    return "MAIL_PORT must be a valid SMTP port.";
  }
  if ((mail.port === 465 && !mail.secure) || (mail.port === 587 && mail.secure)) {
    return "SMTP TLS settings do not match the port: 465 requires secure=true, 587 requires secure=false.";
  }
  if (mail.authMethod && !["LOGIN", "PLAIN"].includes(mail.authMethod)) {
    return "MAIL_AUTH_METHOD must be LOGIN, PLAIN, or unset for automatic selection.";
  }
  return null;
}

// Share options between the production sender and the no-send verification script.
export function smtpTransportOptions(mail) {
  return {
    host: mail.host,
    port: mail.port,
    secure: mail.secure,
    requireTLS: !mail.secure,
    auth: { user: mail.user, pass: mail.pass },
    ...(mail.authMethod ? { authMethod: mail.authMethod } : {}),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  };
}

// Keep SMTP diagnostics useful without exposing raw SMTP text or commands with arguments.
const safeCommands = new Set(["CONN", "EHLO", "HELO", "STARTTLS", "AUTH", "AUTH PLAIN", "AUTH LOGIN", "AUTH CRAM-MD5", "AUTH XOAUTH2", "MAIL FROM", "RCPT TO", "DATA", "QUIT"]);
const safeCodes = new Set(["EAUTH", "ECONNECTION", "ETIMEDOUT", "EDNS", "ESOCKET", "ETLS", "ECONNREFUSED", "ENETUNREACH", "ECONNRESET", "EENVELOPE", "EMESSAGE", "EPROTOCOL", "ESTREAM", "ESECURITY", "ENOAUTH", "EINVALIDAUTH"]);

export function smtpErrorDetails(error) {
  const candidateCode = error?.code || error?.cause?.code;
  const details = { code: safeCodes.has(candidateCode) ? candidateCode : "UNKNOWN" };
  if (Number.isInteger(error?.responseCode) && error.responseCode >= 400 && error.responseCode <= 599) {
    details.responseCode = error.responseCode;
  }
  const command = typeof error?.command === "string" ? error.command.toUpperCase() : "";
  if (safeCommands.has(command)) details.command = command;
  // Extract only the numeric enhanced status, never the server text.
  const response = typeof error?.response === "string" ? error.response : "";
  const status = /^\s*\d{3}[ -]([245]\.\d{1,3}\.\d{1,3})(?:\s|$)/.exec(response);
  if (status) details.enhancedStatus = status[1];
  if (/\b(?:ip|address)\b.{0,60}\b(?:block(?:ed)?|denied|restricted|blacklist(?:ed)?)\b|\b(?:block(?:ed)?|denied|restricted|blacklist(?:ed)?)\b.{0,60}\b(?:ip|address)\b/i.test(response)) {
    details.hint = "provider_address_restriction";
  } else if (/\b(?:smtp|third.party|authentication|login)\b.{0,50}\b(?:disabled|not allowed|not permitted)\b/i.test(response)) {
    details.hint = "provider_access_restriction";
  } else if (/\b(?:invalid credentials|invalid password|bad credentials|incorrect password|authentication failed|invalid login)\b/i.test(response)) {
    details.hint = "credentials_or_provider_policy_rejected";
  }
  return details;
}

export function createMailer({ mail, createTransport, logger = console }) {
  let transporter;
  const fail = (error, details = {}) => {
    // Never log credentials, message contents, recipient addresses, or raw server replies.
    logger.error("[mailer] Email failed:", { provider: "smtp", ...details, error });
    return { success: false, error };
  };

  return async function sendMail({ to, subject, html, replyTo }) {
    const problem = mailConfigurationError(mail);
    if (problem) return fail(problem);
    try {
      transporter ||= createTransport(smtpTransportOptions(mail));
      const resolvedReplyTo = replyTo || mail.replyTo;
      const info = await transporter.sendMail({
        from: { name: mail.fromName || "Aksh Systems", address: mail.fromAddress },
        to, subject, html,
        ...(resolvedReplyTo ? { replyTo: resolvedReplyTo } : {}),
      });
      if (!info.messageId || (Array.isArray(info.accepted) && info.accepted.length === 0)) {
        return fail("SMTP server did not confirm message acceptance.");
      }
      logger.log("[mailer] Accepted by SMTP:", { messageId: info.messageId });
      return { success: true, messageId: info.messageId };
    } catch (error) {
      const details = smtpErrorDetails(error);
      const code = details.code;
      const message = code === "EAUTH"
        ? "SMTP authentication failed. Check the mailbox credentials and SMTP access."
        : "SMTP connection or delivery failed. Check hosting egress, mail server, port and TLS. Verify provider logs before retrying.";
      return fail(message, details);
    }
  };
}
