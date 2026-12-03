import { brand } from "@/lib/brand";

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || `${brand.name} <no-reply@mail.ibaskin.online>`;
const SUPPORT_EMAIL =
  process.env.RESEND_REPLY_TO_EMAIL || brand.email;
const PUBLIC_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL &&
  !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")
    : "https://ibaskin.online";
const EMAIL_LOGO_URL = `${PUBLIC_SITE_URL}/email-logo.png`;

function renderEmailHeader(label: string): string {
  return `
    <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 18px; border-bottom: 1px solid #eceae4; padding-bottom: 14px;">
      <tr>
        <td style="vertical-align: middle; width: 56px; padding-right: 14px; padding-bottom: 14px;">
          <img src="${EMAIL_LOGO_URL}" alt="${escapeHtml(brand.name)}" width="56" height="56" style="display: block; width: 56px; height: 56px; border-radius: 9999px; border: 0;" />
        </td>
        <td style="vertical-align: middle; padding-bottom: 14px; font-family: sans-serif; font-size: 15px; font-weight: 700; letter-spacing: 0.03em; color: #0d503f;">
          ${escapeHtml(label)}
        </td>
      </tr>
    </table>
  `;
}

export interface ReceiptOrderItem {
  id?: string;
  title: string;
  category?: string;
  quantity?: number;
  price_usd?: number;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatReceiptDate(iso?: string): string {
  try {
    return new Date(iso || Date.now()).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

async function postResendEmail(payload: {
  to: string;
  subject: string;
  html: string;
  label: string;
}): Promise<void> {
  if (!RESEND_API_KEY || !payload.to) return;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          reply_to: SUPPORT_EMAIL,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
        }),
      });
      if (res.ok) return;
      console.error(`Resend ${payload.label} failed:`, res.status, await res.text());
      return;
    } catch (err) {
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 800));
        continue;
      }
      console.error(`Resend ${payload.label} error:`, err);
    }
  }
}

export async function sendOrderReceiptEmail(params: {
  to: string;
  customerName?: string;
  reference: string;
  amountUsd: number;
  items: ReceiptOrderItem[];
  accessUrl: string;
  paidAt?: string;
}): Promise<void> {
  if (!RESEND_API_KEY || !params.to) return;

  const itemRows = (params.items || [])
    .map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unit = Number(item.price_usd || 0);
      const lineTotal = (unit * qty).toFixed(2);
      const cat = item.category ? ` (${escapeHtml(String(item.category))})` : "";
      return `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eceae4; font-size: 14px; color: #1f1e1d;">
            ${escapeHtml(item.title)}${cat}${qty > 1 ? ` &times; ${qty}` : ""}
          </td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eceae4; font-size: 14px; color: #1f1e1d; text-align: right; white-space: nowrap;">
            $${lineTotal} USD
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1f1e1d; background: #ffffff; border: 1px solid #e5e3dc; padding: 32px 28px;">
      ${renderEmailHeader(`${brand.name} · Payment Receipt`)}
      <h2 style="font-size: 24px; margin: 0 0 8px 0; font-weight: 600;">Thank you for your order${params.customerName ? `, ${escapeHtml(params.customerName)}` : ""}.</h2>
      <p style="font-family: sans-serif; font-size: 14px; color: #666662; margin: 0 0 22px 0; line-height: 1.5;">
        Your payment of <strong>$${params.amountUsd.toFixed(2)} USD</strong> has been confirmed.
      </p>

      ${
        itemRows
          ? `<table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-family: sans-serif;">
              <thead>
                <tr>
                  <th style="text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #757575; padding-bottom: 8px; border-bottom: 1px solid #e5e3dc;">Item</th>
                  <th style="text-align: right; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #757575; padding-bottom: 8px; border-bottom: 1px solid #e5e3dc;">Amount</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
              <tfoot>
                <tr>
                  <td style="padding-top: 12px; font-size: 14px; font-weight: 700; color: #1f1e1d;">Total Paid</td>
                  <td style="padding-top: 12px; font-size: 14px; font-weight: 700; color: #0d503f; text-align: right;">$${params.amountUsd.toFixed(2)} USD</td>
                </tr>
              </tfoot>
            </table>`
          : ""
      }

      <div style="font-family: sans-serif; font-size: 12px; color: #666662; background: #f9f9f9; border: 1px solid #eceae4; padding: 12px 14px; margin-bottom: 22px; line-height: 1.6;">
        <div><strong>Date:</strong> ${escapeHtml(formatReceiptDate(params.paidAt))}</div>
        <div><strong>Reference:</strong> ${escapeHtml(params.reference)}</div>
      </div>

      <p style="font-family: sans-serif; font-size: 14px; margin: 0 0 12px 0;">Click below to read online or download your purchase:</p>
      <a href="${params.accessUrl}" style="display: inline-block; padding: 12px 24px; background: #0d503f; color: #ffffff; text-decoration: none; font-family: sans-serif; font-size: 14px; font-weight: 600; margin-bottom: 20px;">
        Open My Library
      </a>

      <p style="font-family: sans-serif; font-size: 12px; color: #757575; line-height: 1.6; margin: 0;">
        Save this email — your personal access link is <a href="${params.accessUrl}" style="color: #0d503f;">${params.accessUrl}</a>. No account needed to return anytime.<br />
        Questions? Contact <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" style="color: #0d503f;">${escapeHtml(SUPPORT_EMAIL)}</a>.
      </p>
    </div>
  `;

  await postResendEmail({
    to: params.to,
    subject: `Your ${brand.name} Receipt & Library Access`,
    html,
    label: "order receipt",
  });
}

export async function sendDonationReceiptEmail(params: {
  to: string;
  donorName?: string;
  givingType?: string;
  reference: string;
  amountUsd: number;
  paidAt?: string;
}): Promise<void> {
  if (!RESEND_API_KEY || !params.to) return;

  const giftLabel =
    params.givingType === "partner" ? "partnership gift" : "one-time gift";

  const html = `
    <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1f1e1d; background: #ffffff; border: 1px solid #e5e3dc; padding: 32px 28px;">
      ${renderEmailHeader("iBaskin Foundation · Gift Receipt")}
      <h2 style="font-size: 24px; margin: 0 0 8px 0; font-weight: 600;">Thank you for your gift${params.donorName ? `, ${escapeHtml(params.donorName)}` : ""}.</h2>
      <p style="font-family: sans-serif; font-size: 14px; color: #666662; margin: 0 0 20px 0; line-height: 1.6;">
        Your ${giftLabel} of <strong>$${params.amountUsd.toFixed(2)} USD</strong> has been received by the iBaskin Foundation.
      </p>

      <div style="font-family: sans-serif; font-size: 12px; color: #666662; background: #f9f9f9; border: 1px solid #eceae4; padding: 12px 14px; margin-bottom: 20px; line-height: 1.6;">
        <div><strong>Date:</strong> ${escapeHtml(formatReceiptDate(params.paidAt))}</div>
        <div><strong>Reference:</strong> ${escapeHtml(params.reference)}</div>
        <div><strong>Amount:</strong> $${params.amountUsd.toFixed(2)} USD</div>
      </div>

      <p style="font-family: sans-serif; font-size: 13px; color: #666662; line-height: 1.6; margin: 0 0 12px 0;">
        Your generosity supports The Listening Ear (free faith-based counseling) and ongoing outreach. Thank you for partnering with us.
      </p>
      <p style="font-family: sans-serif; font-size: 12px; color: #757575; margin: 0;">
        Questions? Contact <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" style="color: #0d503f;">${escapeHtml(SUPPORT_EMAIL)}</a>.
      </p>
    </div>
  `;

  await postResendEmail({
    to: params.to,
    subject: `iBaskin Foundation — Gift Receipt`,
    html,
    label: "donation receipt",
  });
}
