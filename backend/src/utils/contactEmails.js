import { autoReplyHtml, companyEnquiryHtml } from "./emailTemplates.js";

export async function deliverContactEmails({ doc, sendMail, mail, logger = console }) {
  const customer = {
    to: doc.email,
    subject: "We received your enquiry — Aksh Systems",
    html: autoReplyHtml(),
    replyTo: mail.replyTo || mail.fromAddress,
  };
  const company = {
    to: mail.notifyTo || mail.fromAddress,
    subject: "New website enquiry — Aksh Systems",
    html: companyEnquiryHtml(doc),
    replyTo: doc.email,
  };
  // Separate messages keep customer details out of the acknowledgement and
  // avoid leaking the internal notification recipient to the website visitor.
  const results = await Promise.allSettled(
    [customer, company].map(message => Promise.resolve().then(() => sendMail(message)))
  );
  const delivery = {};
  for (const [index, label] of ["customer", "company"].entries()) {
    const result = results[index];
    delivery[label] = result.status === "fulfilled" && result.value?.success === true
      ? "accepted" : "failed";
    if (delivery[label] === "failed") {
      logger.error("[mailer] Enquiry delivery failed", { channel: label, enquiryId: doc.id || doc._id });
    }
  }
  return delivery;
}
