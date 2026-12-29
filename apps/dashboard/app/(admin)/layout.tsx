import { prisma } from "@imerbela/db";
import { Nav } from "@/components/Nav";
import { logoutAction } from "@/lib/actions/auth";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [unread, applications, toShip] = await Promise.all([
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.dealerProfile.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "CONFIRMED" } }),
  ]);
  return (
    <div className="shell">
      <Nav name={admin.name} storefrontUrl={process.env.STOREFRONT_URL ?? "http://localhost:3000"} logout={logoutAction} counts={{ "/messages": unread, "/dealers": applications, "/orders": toShip }} />
      <main className="content">{children}</main>
    </div>
  );
}
