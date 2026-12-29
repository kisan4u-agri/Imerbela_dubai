import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { safePath } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Sign in") };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safePath((await searchParams).next);
  if (await getCustomer()) redirect(next);
  const { t } = await getI18n();
  return <div className="wrap section center"><h1>{t("Sign in")}</h1><LoginForm next={next} /></div>;
}
