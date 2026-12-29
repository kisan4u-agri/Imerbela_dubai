/** "050 123 4567", "+971 50 123 4567", "00971501234567" -> "+971501234567". Numbers from abroad work with a leading + or 00. */
export function normalizePhone(input: string | null | undefined): string | null {
  if (!input) return null;
  const raw = input.replace(/[^\d+]/g, "").replace(/^00/, "+");
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") && !digits.startsWith("971")) return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  const local = digits.replace(/^971/, "").replace(/^0/, "");
  return /^5\d{8}$/.test(local) ? `+971${local}` : null;
}

export function normalizeEmail(input: string | null | undefined): string | null {
  const email = input?.trim().toLowerCase();
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** Login box accepts either; returns which one it was. */
export function parseIdentifier(input: string): { email: string } | { phone: string } | null {
  if (input.includes("@")) {
    const email = normalizeEmail(input);
    return email ? { email } : null;
  }
  const phone = normalizePhone(input);
  return phone ? { phone } : null;
}
