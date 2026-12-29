import Link from "next/link";
import { redirect } from "next/navigation";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Dealer application") };
}

export default async function StatusPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/dealer/status");
  const d = customer.dealerProfile;
  if (!d) redirect("/dealer");
  if (d.status === "APPROVED") redirect("/dealer/order");
  const { t } = await getI18n();
  const view = {
    PENDING: { title: "We are reviewing your application", text: t("We'll email you as soon as {x} is approved. You can shop as a customer until then.", { x: d.storeName }), href: "/products", cta: "Continue shopping" },
    REJECTED: { title: "Your application was not approved", text: t("Update your details and send it again."), href: "/dealer/apply", cta: "Dealer application" },
    SUSPENDED: { title: "Your dealer account is on hold", text: t("Please contact us to reopen it."), href: "/contact", cta: "Contact" },
  }[d.status];
  return (
    <div className="wrap wrap--narrow section empty">
      <h1>{t(view.title)}</h1>
      <p>{view.text}</p>
      {d.rejectionReason && d.status !== "PENDING" && <p className="notice notice--error">{t("Reason")}: {d.rejectionReason}</p>}
      <Link href={view.href} className="btn btn--gold">{t(view.cta)}</Link>
    </div>
  );
}
