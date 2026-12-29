import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { safePath } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Create account") };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next);
  if (await getCustomer()) redirect(next);
  const { t } = await getI18n();
  return <div className="wrap section center"><h1>{t("Create account")}</h1><RegisterForm next={next} /></div>;
}
