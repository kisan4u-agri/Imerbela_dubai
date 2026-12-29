import Link from "next/link";
import { getI18n } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getI18n();
  return <div className="wrap section empty"><h1>{t("Page not found")}</h1><p>{t("This page doesn't exist, or it isn't available to your account.")}</p><Link href="/products" className="btn btn--gold">{t("Continue shopping")}</Link></div>;
}
