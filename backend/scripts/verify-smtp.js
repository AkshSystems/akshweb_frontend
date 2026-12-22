import "dotenv/config";
import nodemailer from "nodemailer";
import { readMailConfig } from "../src/config.js";
import { mailConfigurationError, smtpErrorDetails, smtpTransportOptions } from "../src/utils/mailTransport.js";

const mail = readMailConfig();
const problem = mailConfigurationError(mail);
if (problem) {
  console.error(problem);
  process.exitCode = 1;
} else {
  const transport = nodemailer.createTransport(smtpTransportOptions(mail));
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
