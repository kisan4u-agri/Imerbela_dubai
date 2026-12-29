import { prisma, type Prisma } from "@imerbela/db";

/** Store settings kept in the Setting table and edited from the admin panel. */
export type StoreSettings = {
  orders: { prefix: string; nextNumber: number };
  /** Customers and dealers have their own delivery fee and free-delivery limit. */
  shipping: { fee: number; freeAbove: number; dealerFee: number; dealerFreeAbove: number; label: string };
  vat: { trn: string | null; rate: number };
  payments: { cod: boolean; dealerCod: boolean; bankTransfer: boolean; bankDetails: string };
  store: { name: string; email: string; phone: string; whatsapp: string; address: string };
  /** Seller details printed on tax invoices. */
  invoice: { prefix: string; nextNumber: number; legalName: string; address: string; footer: string };
};

export const DEFAULT_SETTINGS: StoreSettings = {
  orders: { prefix: "D", nextNumber: 1001 },
  shipping: { fee: 2000, freeAbove: 19900, dealerFee: 5000, dealerFreeAbove: 100000, label: "Standard delivery" },
  vat: { trn: null, rate: 5 },
  payments: { cod: true, dealerCod: true, bankTransfer: true, bankDetails: "" },
  store: { name: "Imerbela", email: "", phone: "", whatsapp: "", address: "" },
  invoice: { prefix: "INV", nextNumber: 1, legalName: "", address: "", footer: "" },
};

type Db = Prisma.TransactionClient | typeof prisma;

export async function getSettings(db: Db = prisma): Promise<StoreSettings> {
  const rows = await db.setting.findMany({ where: { key: { in: Object.keys(DEFAULT_SETTINGS) } } });
  const settings = structuredClone(DEFAULT_SETTINGS) as Record<string, object>;
  for (const row of rows) settings[row.key] = { ...settings[row.key], ...(row.value as object) };
  return settings as StoreSettings;
}

export async function saveSetting<K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) {
  await prisma.setting.upsert({
    where: { key },
    update: { value: value as Prisma.InputJsonValue },
    create: { key, value: value as Prisma.InputJsonValue },
  });
}
