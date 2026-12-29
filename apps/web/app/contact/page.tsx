import { getSettings } from "@imerbela/orders";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Contact") };
}

export default async function ContactPage() {
  const [{ t }, { store }] = await Promise.all([getI18n(), getSettings()]);
  return (
    <div className="wrap wrap--narrow section">
      <h1>{t("Talk to us")}</h1>
      <p className="muted">{t("Ask about a product, an order or a dealer account.")}</p>
      {store.email && <p>{t("Email")}: <a href={`mailto:${store.email}`}>{store.email}</a></p>}
      {store.phone && <p>{t("Phone")}: <a href={`tel:${store.phone}`} dir="ltr">{store.phone}</a></p>}
      <EnquiryForm />
    </div>
  );
}
