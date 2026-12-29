import { redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { EMIRATES } from "@imerbela/orders";
import { AccountShell } from "@/components/AccountShell";
import { AddressBook } from "@/components/AddressBook";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Saved addresses") };
}

export default async function AddressesPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/account/addresses");
  const [{ lang, t }, addresses] = await Promise.all([
    getI18n(),
    prisma.address.findMany({ where: { customerId: customer.id }, orderBy: [{ isDefault: "desc" }, { id: "desc" }], select: { id: true, name: true, line1: true, line2: true, area: true, emirateCode: true, phone: true, isDefault: true } }),
  ]);
  return (
    <AccountShell active="addresses">
      <h1>{t("Saved addresses")}</h1>
      <AddressBook addresses={addresses} emirates={EMIRATES.map((e) => ({ code: e.code, name: pick(lang, e.name, e.nameAr) }))} name={[customer.firstName, customer.lastName].filter(Boolean).join(" ")} />
    </AccountShell>
  );
}
