import { redirect } from "next/navigation";
import { EMIRATES } from "@imerbela/orders";
import { DealerForm } from "@/components/DealerForm";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Dealer application") };
}

export default async function ApplyPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/dealer/apply");
  const d = customer.dealerProfile;
  if (d && d.status !== "REJECTED") redirect("/dealer/status");
  const { lang, t } = await getI18n();
  const defaults = d
    ? { storeName: d.storeName, contactName: d.contactName, businessType: d.businessType, tradeLicenseNo: d.tradeLicenseNo, trn: d.trn, emirateCode: d.emirateCode, city: d.city, address: d.address, message: d.message }
    : { contactName: [customer.firstName, customer.lastName].filter(Boolean).join(" ") };
  return (
    <div className="wrap wrap--narrow section">
      <h1>{t("Dealer application")}</h1>
      {d?.rejectionReason && <p className="notice notice--error">{t("Reason")}: {d.rejectionReason}</p>}
      <DealerForm emirates={EMIRATES.map((e) => ({ code: e.code, name: pick(lang, e.name, e.nameAr) }))} defaults={defaults} hasLicence={!!d?.tradeLicenseDoc} />
    </div>
  );
}
