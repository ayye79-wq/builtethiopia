import { Router } from "express";
import { logger } from "../lib/logger";
import { formRateLimit } from "../middlewares/rateLimit";

const router = Router();

const PURPOSE_OPTIONS = [
  "Institutional Partnership",
  "Project Update",
  "Official Documents",
  "Media Inquiry",
  "Data Correction",
  "General Government Inquiry",
] as const;

const INSTITUTION_TYPES = [
  "Federal Ministry",
  "Regional Government",
  "City Administration",
  "Public Enterprise",
  "Investment Authority",
  "University / Research Institution",
  "Development Organization",
  "International Organization",
  "Other Government Body",
] as const;

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Visitors write these fields, so none of them may add markup to the email. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ENTITIES[c]!);
}

router.post("/contact/government", formRateLimit, async (req, res) => {
  const {
    organizationName,
    contactPerson,
    position,
    email,
    phone,
    institutionType,
    purpose,
    message,
  } = req.body as Record<string, string>;

  // Validate required fields
  const required: [string, string][] = [
    ["organizationName", "Organization Name"],
    ["contactPerson", "Contact Person"],
    ["position", "Position / Title"],
    ["email", "Email"],
    ["institutionType", "Institution Type"],
    ["purpose", "Purpose of Contact"],
    ["message", "Message"],
  ];

  for (const [field, label] of required) {
    const value: unknown = req.body?.[field];
    if (typeof value !== "string" || !value.trim()) {
      res.status(400).json({ error: `${label} is required.` });
      return;
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }

  if (!PURPOSE_OPTIONS.includes(purpose as typeof PURPOSE_OPTIONS[number])) {
    res.status(400).json({ error: "Invalid purpose selection." });
    return;
  }

  if (!INSTITUTION_TYPES.includes(institutionType as typeof INSTITUTION_TYPES[number])) {
    res.status(400).json({ error: "Invalid institution type selection." });
    return;
  }

  const htmlBody = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Georgia, serif; color: #1e293b; max-width: 640px; margin: 0 auto; padding: 32px 24px;">
  <div style="border-bottom: 3px solid #d97706; padding-bottom: 16px; margin-bottom: 28px;">
    <h1 style="font-size: 22px; margin: 0 0 4px; color: #0f172a;">BuiltEthiopia</h1>
    <p style="font-size: 11px; color: #64748b; margin: 0; letter-spacing: 1px; text-transform: uppercase;">Government Relations — New Inquiry</p>
  </div>

  <table style="width: 100%; border-collapse: collapse; margin-bottom: 28px;">
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; width: 40%; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Purpose</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #d97706; font-weight: bold;">${escapeHtml(purpose)}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Organization</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${escapeHtml(organizationName)}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Institution Type</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${escapeHtml(institutionType)}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Contact Person</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${escapeHtml(contactPerson)}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Position / Title</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${escapeHtml(position)}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Email</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;"><a href="mailto:${escapeHtml(email)}" style="color: #d97706;">${escapeHtml(email)}</a></td>
    </tr>
    ${phone ? `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Phone</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${escapeHtml(String(phone))}</td>
    </tr>` : ""}
  </table>

  <div style="background: #f8fafc; border-left: 3px solid #d97706; padding: 20px; margin-bottom: 32px;">
    <p style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 12px;">Message</p>
    <p style="font-size: 14px; color: #334155; line-height: 1.7; margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
  </div>

  <div style="border-top: 1px solid #e2e8f0; padding-top: 20px;">
    <p style="font-size: 11px; color: #94a3b8; margin: 0;">
      Submitted via builtethiopia.com/government · Government Relations Contact Form
    </p>
  </div>
</body>
</html>
`;

  const textBody = [
    `BUILTETHIOPIA — GOVERNMENT RELATIONS INQUIRY`,
    ``,
    `Purpose: ${purpose}`,
    `Organization: ${organizationName}`,
    `Institution Type: ${institutionType}`,
    `Contact Person: ${contactPerson}`,
    `Position: ${position}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    ``,
    `MESSAGE:`,
    message,
    ``,
    `---`,
    `Submitted via builtethiopia.com/government`,
  ].filter(Boolean).join("\n");

  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      logger.error("RESEND_API_KEY is not configured");
      res.status(503).json({ error: "Email service is not configured." });
      return;
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL ?? "BuiltEthiopia <onboarding@resend.dev>",
        to: [process.env.RESEND_TO_EMAIL ?? "hello@builtethiopia.com"],
        reply_to: email,
        subject: `[${purpose}] ${organizationName} — ${contactPerson}`.replace(/\s+/g, " "),
        html: htmlBody,
        text: textBody,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error({ status: response.status, body: errorText }, "Resend API error");
      res.status(502).json({ error: "Email delivery failed. Please try again or contact us directly." });
      return;
    }

    req.log.info({ organizationName, purpose }, "Government contact form submitted");
    res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "Government contact form error");
    res.status(500).json({ error: "An unexpected error occurred. Please try again." });
  }
});

export default router;
