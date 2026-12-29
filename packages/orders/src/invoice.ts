import { prisma } from "@imerbela/db";
import { getSettings } from "./settings";

/** "INV" + 1 -> "INV00001". */
export const formatInvoiceNumber = (prefix: string, n: number) => `${prefix}${String(n).padStart(5, "0")}`;

/**
 * Gives the order a sequential tax invoice number the first time it is invoiced.
 * Later calls return the same number, so a re-download never burns a new one.
 */
export async function ensureInvoiceNumber(orderId: number): Promise<string> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, select: { invoiceNumber: true } });
    if (order.invoiceNumber) return order.invoiceNumber;
    const settings = await getSettings(tx);
    // Lock the counter row so two admins can't get the same number
    const rows = await tx.$queryRaw<{ value: { nextNumber: number } }[]>`
      UPDATE "Setting"
      SET value = jsonb_set(value, '{nextNumber}', to_jsonb(COALESCE((value->>'nextNumber')::int, 1) + 1)), "updatedAt" = now()
      WHERE key = 'invoice'
      RETURNING value`;
    let n = rows[0] ? rows[0].value.nextNumber - 1 : settings.invoice.nextNumber;
    if (!rows[0]) await tx.setting.create({ data: { key: "invoice", value: { ...settings.invoice, nextNumber: n + 1 } } });
    let number = formatInvoiceNumber(settings.invoice.prefix, n);
    while (await tx.order.findUnique({ where: { invoiceNumber: number }, select: { id: true } })) {
      n += 1;
      number = formatInvoiceNumber(settings.invoice.prefix, n);
      await tx.$executeRaw`UPDATE "Setting" SET value = jsonb_set(value, '{nextNumber}', to_jsonb(${n + 1}::int)) WHERE key = 'invoice'`;
    }
    await tx.order.update({ where: { id: orderId }, data: { invoiceNumber: number, invoicedAt: new Date() } });
    return number;
  });
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function below1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const rest = r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? ` ${ONES[r % 10]}` : ""}`;
  return [h ? `${ONES[h]} Hundred` : "", rest].filter(Boolean).join(" ");
}

/** 136135 fils -> "One Thousand Three Hundred Sixty One Dirhams and Thirty Five Fils Only". */
export function amountInWords(fils: number): string {
  let aed = Math.floor(Math.abs(fils) / 100);
  const f = Math.abs(fils) % 100;
  const parts: string[] = [];
  for (const [unit, size] of [["Million", 1e6], ["Thousand", 1e3]] as const) {
    const q = Math.floor(aed / size);
    if (q) parts.push(`${below1000(q)} ${unit}`);
    aed %= size;
  }
  if (aed) parts.push(below1000(aed));
  return `${parts.join(" ") || "Zero"} Dirhams${f ? ` and ${below1000(f)} Fils` : ""} Only`;
}
