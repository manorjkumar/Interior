import { Resend } from "resend";
import type { SanitizedConsultationData } from "../consultation.ts";

export interface EmailDispatchResult {
  sent: boolean;
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderLine(text: string): string {
  return text.replace(/[\r\n]+/g, " ").trim();
}

export function buildConsultationEmailText(
  referenceCode: string,
  data: SanitizedConsultationData
): string {
  const est = data.estimateSummary;
  const lines = [
    "FRESHBEES INTERIOR — NEW CONSULTATION ENQUIRY",
    `Reference Number: ${referenceCode}`,
    "",
    `Customer Name: ${data.fullName}`,
    `Phone Number: ${data.phone}`,
    `Email: ${data.email}`,
    `City: ${data.city || "Not specified"}`,
    `Property Type / Scope: ${data.residenceScope}`,
    "",
    "Message:",
    data.message || "No additional notes provided.",
  ];

  if (est) {
    lines.push(
      "",
      "Attached Cost Estimator Summary:",
      `- Property: ${est.propertyLabel} (${est.bedrooms} BHK)`,
      `- Carpet Area: ${est.sqft.toLocaleString()} sq.ft.`,
      `- Design Style: ${est.styleLabel}`,
      `- Indicative Range: ${est.budgetRange} (~${est.weeks} weeks)`,
      `- Disciplines: ${est.serviceLabels.join(", ")}`
    );
  }

  return lines.join("\n");
}

export function buildConsultationEmailHtml(
  referenceCode: string,
  data: SanitizedConsultationData
): string {
  const est = data.estimateSummary;
  const estimateBlock = est
    ? `
      <h3 style="margin-top:24px;color:#49372B;font-size:14px;text-transform:uppercase;letter-spacing:1px;">
        Attached Estimator Summary
      </h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#1F1713;">
        <tr><td style="padding:6px 0;color:#8C7765;width:150px;">Property</td><td style="padding:6px 0;"><strong>${escapeHtml(est.propertyLabel)} (${est.bedrooms} BHK)</strong></td></tr>
        <tr><td style="padding:6px 0;color:#8C7765;">Area</td><td style="padding:6px 0;">${est.sqft.toLocaleString()} sq.ft.</td></tr>
        <tr><td style="padding:6px 0;color:#8C7765;">Style</td><td style="padding:6px 0;">${escapeHtml(est.styleLabel)}</td></tr>
        <tr><td style="padding:6px 0;color:#8C7765;">Indicative Budget</td><td style="padding:6px 0;"><strong>${escapeHtml(est.budgetRange)}</strong> (~${est.weeks} weeks)</td></tr>
        <tr><td style="padding:6px 0;color:#8C7765;">Disciplines</td><td style="padding:6px 0;">${escapeHtml(est.serviceLabels.join(", "))}</td></tr>
      </table>
    `
    : "";

  return `
    <div style="font-family:Arial,sans-serif;background:#F4EFE6;padding:32px;color:#1F1713;">
      <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E8DED0;padding:32px;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#49372B;">
          FRESHBEES INTERIOR · NEW CONSULTATION LEAD
        </p>
        <h2 style="margin:10px 0 4px;font-size:22px;color:#1F1713;">
          Reference: ${escapeHtml(referenceCode)}
        </h2>
        <p style="margin:0 0 24px;font-size:13px;color:#8C7765;">
          Submitted via the studio consultation enquiry form.
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;color:#8C7765;width:150px;">Customer Name</td><td style="padding:8px 0;"><strong>${escapeHtml(data.fullName)}</strong></td></tr>
          <tr><td style="padding:8px 0;color:#8C7765;">Phone Number</td><td style="padding:8px 0;">${escapeHtml(data.phone)}</td></tr>
          <tr><td style="padding:8px 0;color:#8C7765;">Email</td><td style="padding:8px 0;">${escapeHtml(data.email)}</td></tr>
          <tr><td style="padding:8px 0;color:#8C7765;">City</td><td style="padding:8px 0;">${escapeHtml(data.city || "Not specified")}</td></tr>
          <tr><td style="padding:8px 0;color:#8C7765;">Property Type</td><td style="padding:8px 0;">${escapeHtml(data.residenceScope)}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#F4EFE6;border-left:3px solid #E0B870;">
          <p style="margin:0 0 6px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#49372B;">Message</p>
          <p style="margin:0;font-size:14px;line-height:1.6;white-space:pre-wrap;color:#1F1713;">${escapeHtml(data.message || "No additional notes provided.")}</p>
        </div>
        ${estimateBlock}
      </div>
    </div>
  `;
}

export async function sendConsultationNotification(
  referenceCode: string,
  data: SanitizedConsultationData
): Promise<EmailDispatchResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.CONSULTATION_FROM_EMAIL?.trim();
  const recipientEnv = process.env.CONSULTATION_RECIPIENT_EMAIL?.trim();
  const recipients = recipientEnv
    ? recipientEnv
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)
    : [];

  if (!apiKey || !fromEmail || recipients.length === 0) {
    return {
      sent: false,
      reason: "Email notification credentials are not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: recipients,
      replyTo: sanitizeHeaderLine(data.email),
      subject: sanitizeHeaderLine(
        `[${referenceCode}] New Consultation Brief — ${data.fullName}`
      ),
      text: buildConsultationEmailText(referenceCode, data),
      html: buildConsultationEmailHtml(referenceCode, data),
    });

    if (error) {
      return { sent: false, reason: error.message };
    }

    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Email dispatch failed.",
    };
  }
}
