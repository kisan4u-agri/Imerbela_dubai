/**
 * Outgoing email. With SMTP_HOST unset (local development) messages are printed to the
 * terminal instead of sent, so checkout and OTP login work without a mail account.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { prisma } from "@imerbela/db";
import { formatOrderNumber, formatPrice } from "./money";
import { orderKey } from "./order-key";
import { getSettings } from "./settings";

let transporter: Transporter | null = null;

function getTransport(): Transporter | null {
  if (!process.env.SMTP_HOST) return null;
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export async function sendMail(msg: { to: string; subject: string; html: string; text: string; bcc?: string }) {
  const transport = getTransport();
  if (!transport) {
    console.log(`\n── email (SMTP not configured, not sent) ──\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n──\n`);
    return;
  }
  await transport.sendMail({ from: process.env.MAIL_FROM, ...msg });
}

const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#111">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td style="background:#000;padding:20px 28px;color:#e8b931;font-size:26px;font-family:Georgia,serif">imerbela</td></tr>
<tr><td style="padding:28px">
<h1 style="font-size:20px;margin:0 0 16px">${title}</h1>
${body}
</td></tr>
<tr><td style="background:#000;color:#bbb;padding:16px 28px;font-size:12px">Questions? Just reply to this email.</td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendOrderConfirmation(orderId: number) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: { where: { parentId: null }, include: { components: true } } },
  });
  if (!order.email) return;
  const number = formatOrderNumber(order);
  const address = order.shippingAddress as Record<string, string | null>;
  const url = `${process.env.STOREFRONT_URL ?? "http://localhost:3000"}/order/${order.id}?key=${orderKey(order.id)}`;
  const { payments } = await getSettings();
  const paymentLine =
    order.paymentMethod === "COD"
      ? "Cash on delivery: please keep the amount ready."
      : `Please transfer the total and use ${number} as the reference. We pack your order once the transfer arrives.${payments.bankDetails ? ` ${payments.bankDetails}` : ""}`;

  const rows = order.items
    .map((i) => {
      const free = i.components.filter((c) => c.isFree).map((c) => `<br><span style="color:#3f7d20;font-size:12px">+ ${c.quantity} × ${esc(c.name)} ${esc(c.variantTitle)} free</span>`).join("");
      return `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(i.name)}${i.variantTitle ? ` <span style="color:#666">(${esc(i.variantTitle)})</span>` : ""} × ${i.quantity}${free}</td>
<td align="right" style="padding:8px 0;border-bottom:1px solid #eee">${formatPrice(i.unitPrice * i.quantity)}</td></tr>`;
    })
    .join("");

  const html = layout(
    `Thank you for your order ${number}`,
    `<p style="margin:0 0 16px;line-height:1.5">Hi ${esc(address.name)}, we have received your order and will let you know when it ships. ${esc(paymentLine)}</p>
<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
<tr><td style="padding:6px 0">Subtotal</td><td align="right">${formatPrice(order.subtotal)}</td></tr>
<tr><td style="padding:6px 0">Shipping</td><td align="right">${order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</td></tr>
<tr><td style="padding:6px 0;font-weight:bold">Total</td><td align="right" style="font-weight:bold">${formatPrice(order.total)}</td></tr>
<tr><td colspan="2" style="color:#666;font-size:12px">Includes ${formatPrice(order.taxTotal)} VAT</td></tr></table>
<p style="margin:20px 0 4px;font-weight:bold">Shipping to</p>
<p style="margin:0;line-height:1.5;color:#333">${esc(address.name)}<br>${esc(address.line1)}${address.line2 ? `, ${esc(address.line2)}` : ""}<br>${esc(address.area)}, ${esc(address.emirate)}<br>${esc(address.phone)}</p>
<p style="margin:24px 0 0"><a href="${url}" style="background:#f5b800;color:#000;padding:12px 22px;text-decoration:none;font-weight:bold;display:inline-block">View your order</a></p>`,
  );
  const text = `Thank you for your order ${number}.\n\n${order.items.map((i) => `${i.name}${i.variantTitle ? ` (${i.variantTitle})` : ""} x ${i.quantity}  ${formatPrice(i.unitPrice * i.quantity)}`).join("\n")}\n\nTotal: ${formatPrice(order.total)}\n${paymentLine}\n\nView your order: ${url}`;

  try {
    await sendMail({ to: order.email, bcc: process.env.ORDER_NOTIFY_EMAIL || undefined, subject: `We received your order ${number}`, html, text });
    await prisma.emailLog.create({ data: { orderId, to: order.email, template: "order_confirmation", status: "sent" } });
  } catch (e) {
    console.error("order email failed", e);
    await prisma.emailLog.create({ data: { orderId, to: order.email, template: "order_confirmation", status: "failed", error: String(e) } });
  }
}

export async function sendShippedEmail(orderId: number) {
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
  if (!order.email) return;
  const number = formatOrderNumber(order);
  const url = `${process.env.STOREFRONT_URL ?? "http://localhost:3000"}/order/${order.id}?key=${orderKey(order.id)}`;
  const tracking = order.trackingNumber ? `Tracking number: <b>${esc(order.trackingNumber)}</b>${order.courier ? ` (${esc(order.courier)})` : ""}` : "";
  try {
    await sendMail({
      to: order.email,
      subject: `Your order ${number} has shipped`,
      html: layout(`Your order ${number} is on its way`, `<p style="line-height:1.5">${tracking}</p><p><a href="${url}">View your order</a></p>`),
      text: `Your order ${number} has shipped. ${order.trackingNumber ? `Tracking: ${order.trackingNumber}` : ""}\n${url}`,
    });
    await prisma.emailLog.create({ data: { orderId, to: order.email, template: "order_shipped", status: "sent" } });
  } catch (e) {
    await prisma.emailLog.create({ data: { orderId, to: order.email, template: "order_shipped", status: "failed", error: String(e) } });
  }
}

export async function sendOtpEmail(to: string, code: string) {
  await sendMail({
    to,
    subject: `${code} is your Imerbela login code`,
    html: layout("Your login code", `<p style="font-size:32px;letter-spacing:6px;font-weight:bold;margin:8px 0">${code}</p><p style="color:#666">It expires in 10 minutes. If you didn't ask for it, ignore this email.</p>`),
    text: `Your Imerbela login code is ${code}. It expires in 10 minutes.`,
  });
}

export async function sendDealerDecisionEmail(to: string, d: { approved: boolean; storeName: string; reason?: string | null }) {
  const url = `${process.env.STOREFRONT_URL ?? "http://localhost:3000"}/dealer`;
  const line = d.approved
    ? `${d.storeName} is approved as an Imerbela dealer. Sign in to see dealer packs and prices.`
    : `We could not approve the dealer application for ${d.storeName}.${d.reason ? ` Reason: ${d.reason}` : ""} You can update your details and apply again.`;
  try {
    await sendMail({ to, subject: d.approved ? "Your dealer account is approved" : "About your dealer application", html: layout("Your dealer application", `<p style="line-height:1.5">${esc(line)}</p><p><a href="${url}">Open Imerbela</a></p>`), text: `${line}\n\n${url}` });
  } catch (e) {
    console.error("dealer email failed", e);
  }
}
