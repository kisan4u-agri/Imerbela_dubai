/**
 * One-time login codes, sent by email or SMS. Codes are stored hashed, expire after
 * 10 minutes, allow 5 tries, and a new one can be requested every 30 seconds.
 */
import { createHash, randomInt } from "node:crypto";
import { prisma, type OtpPurpose } from "@imerbela/db";
import { sendOtpEmail } from "@imerbela/orders";

const TTL_MS = 10 * 60 * 1000;
const RESEND_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

const hash = (code: string, target: string) => createHash("sha256").update(`${target}:${code}:${process.env.SESSION_SECRET ?? ""}`).digest("hex");

export class OtpError extends Error {}

async function sendSms(phone: string, code: string) {
  const provider = process.env.SMS_PROVIDER || "console";
  if (provider === "console") {
    console.log(`\n── SMS to ${phone} (SMS_PROVIDER=console, not sent) ──\nYour Imerbela login code is ${code}\n──\n`);
    return;
  }
  // Plug a real SMS gateway (Twilio, Unifonic...) in here once one is chosen.
  throw new OtpError(`SMS provider "${provider}" is not set up yet.`);
}

export async function requestOtp(target: { email: string } | { phone: string }, purpose: OtpPurpose = "LOGIN") {
  const to = "email" in target ? target.email : target.phone;
  const recent = await prisma.otpCode.findFirst({ where: { target: to, purpose, createdAt: { gt: new Date(Date.now() - RESEND_MS) } } });
  if (recent) throw new OtpError("Please wait 30 seconds before asking for a new code.");

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const customer = await prisma.customer.findFirst({ where: "email" in target ? { email: target.email } : { phone: target.phone } });
  await prisma.otpCode.create({
    data: { target: to, purpose, codeHash: hash(code, to), customerId: customer?.id ?? null, expiresAt: new Date(Date.now() + TTL_MS) },
  });
  if ("email" in target) await sendOtpEmail(target.email, code);
  else await sendSms(target.phone, code);
}

/** True if the code is right. Burns the code on success. */
export async function verifyOtp(target: string, code: string, purpose: OtpPurpose = "LOGIN"): Promise<boolean> {
  const otp = await prisma.otpCode.findFirst({
    where: { target, purpose, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp || otp.attempts >= MAX_ATTEMPTS) return false;
  if (otp.codeHash !== hash(code.trim(), target)) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return false;
  }
  await prisma.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });
  return true;
}
