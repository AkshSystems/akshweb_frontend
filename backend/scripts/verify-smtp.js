import "dotenv/config";
import nodemailer from "nodemailer";
import { readMailConfig } from "../src/config.js";
import { mailConfigurationError, smtpErrorDetails } from "../src/utils/mailTransport.js";

const mail = readMailConfig();
const problem = mailConfigurationError(mail);
if (problem) {
  console.error(problem);
  process.exitCode = 1;
} else {
  const transport = nodemailer.createTransport({
    host: mail.host, port: mail.port, secure: mail.secure,
    requireTLS: !mail.secure, auth: { user: mail.user, pass: mail.pass },
    connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000,
  });
  try {
    await transport.verify();
    console.log("SMTP connection, TLS and authentication verified. No email sent.");
  } catch (error) {
    console.error("SMTP verification failed:", smtpErrorDetails(error));
    process.exitCode = 1;
  } finally {
    transport.close();
  }
}
