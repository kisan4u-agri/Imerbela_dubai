/**
 * Local testing only: one admin, one customer, one approved dealer and one dealer waiting for approval.
 * Passwords are random and written to demo-logins.txt in the repo root (not in git).
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Demo logins are for local testing only.");
  const lines = ["Local test logins for Imerbela Dubai. Do not use these on a live site.", ""];
  const password = async (label: string, email: string) => {
    const pw = randomBytes(6).toString("base64url");
    lines.push(`${label}\n  email:    ${email}\n  password: ${pw}`, "");
    return bcrypt.hash(pw, 10);
  };

  const admin = "admin@imerbela.test";
  const adminHash = await password("Admin panel, http://localhost:3001", admin);
  await prisma.adminUser.upsert({ where: { email: admin }, update: { passwordHash: adminHash, isActive: true }, create: { email: admin, name: "Demo Admin", passwordHash: adminHash, role: "OWNER" } });

  const buyer = async (label: string, email: string, firstName: string, dealer?: "APPROVED" | "PENDING") => {
    const passwordHash = await password(`${label}, http://localhost:3000`, email);
    const role = dealer === "APPROVED" ? ("DEALER" as const) : ("CUSTOMER" as const);
    const c = await prisma.customer.upsert({ where: { email }, update: { passwordHash, role, isBlocked: false }, create: { email, firstName, lastName: "Demo", passwordHash, role } });
    if (dealer) {
      const data = { status: dealer, storeName: `${firstName} Demo Trading`, contactName: `${firstName} Demo`, businessType: "Pharmacy", tradeLicenseNo: "DEMO-0001", emirateCode: "DXB", city: "Deira", address: "Demo Street 1" };
      await prisma.dealerProfile.upsert({ where: { customerId: c.id }, update: { status: dealer }, create: { customerId: c.id, ...data } });
    }
  };
  await buyer("Customer", "customer@imerbela.test", "Sara");
  await buyer("Dealer, approved", "dealer@imerbela.test", "Omar", "APPROVED");
  await buyer("Dealer, waiting for approval", "newdealer@imerbela.test", "Noor", "PENDING");

  const file = resolve(__dirname, "../../../demo-logins.txt");
  writeFileSync(file, lines.join("\n"));
  console.log(`Demo logins are ready. See ${file}`);
}

main()
  .catch((e) => { console.error(e.message ?? e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
