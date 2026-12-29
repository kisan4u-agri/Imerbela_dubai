/**
 * Creates (or resets the password of) an admin panel user.
 *
 *   pnpm admin:create you@example.com "a strong password" "Your Name"
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const [email, password, name = "Owner"] = process.argv.slice(2);

async function main() {
  if (!email || !password) throw new Error('usage: pnpm admin:create <email> <password> ["Name"]');
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.");
  const passwordHash = await bcrypt.hash(password, 10);
  const isFirst = (await prisma.adminUser.count()) === 0;
  const admin = await prisma.adminUser.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash, isActive: true },
    create: { email: email.toLowerCase(), name, passwordHash, role: isFirst ? "OWNER" : "STAFF" },
  });
  console.log(`Admin ${admin.email} (${admin.role}) is ready. Sign in at ${process.env.DASHBOARD_URL ?? "http://localhost:3001"}`);
}

main()
  .catch((e) => {
    console.error(e.message ?? e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
