import { supabase } from "../db/supabase.js";
import { normalizeRecord } from "../utils/normalize.js";
import { sendMail } from "../utils/mailer.js";
import { adminReplyHtml } from "../utils/emailTemplates.js";
import { config } from "../config.js";
import { deliverContactEmails } from "../utils/contactEmails.js";

export async function listContacts(req, res) {
  const limit = Math.min(Number.parseInt(String(req.query.limit), 10) || 50, 100);
  const skip = Math.max(Number.parseInt(String(req.query.skip), 10) || 0, 0);

  const { data, count, error } = await supabase
    .from("contacts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(skip, skip + limit - 1);

  if (error) {
    throw new Error(error.message);
  }

  res.status(200).json({
    data: normalizeRecord(data || []),
    total: count || 0,
    limit,
    skip,
  });
}

export async function getContact(req, res) {
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Contact submission not found");
    err.status = 404;
    throw err;
  }
  res.status(200).json(normalizeRecord(data));
}

export async function createContact(req, res) {
  const payload = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
    subject: req.body.subject,
    message: req.body.message,
  };

  const { data, error } = await supabase
    .from("contacts")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  const doc = normalizeRecord(data);

  // Wait for both SMTP submissions: a serverless runtime may freeze after responding.
  // The saved enquiry survives partial or total mail failure.
  const email = await deliverContactEmails({ doc, sendMail, mail: config.mail });
  res.status(201).json({ ...doc, emailDelivery: email });
}

export async function replyToContact(req, res) {
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error || !data) {
    const err = new Error("Contact submission not found");
    err.status = 404;
    throw err;
  }

  const doc = normalizeRecord(data);
  const replyBody = (req.body.body || "").trim();
  if (!replyBody) {
    return res.status(400).json({ error: "reply body is required" });
  }

  const subject =
    (req.body.subject || "").trim() ||
    `Re: Your enquiry — ${config.mail.fromName}`;

  const result = await sendMail({
    to: doc.email,
    subject,
    html: adminReplyHtml({
      name: doc.name,
      replyBody,
      originalMessage: doc.message,
    }),
    replyTo: config.mail.replyTo,
  });

  if (!result.success) {
    return res.status(502).json({ error: result.error || "Failed to send email" });
  }

  res.status(200).json({ ok: true, messageId: result.messageId });
}
