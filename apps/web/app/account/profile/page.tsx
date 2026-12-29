import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountShell } from "@/components/AccountShell";
import { ProfileForm } from "@/components/ProfileForm";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Profile") };
}

export default async function ProfilePage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/account/profile");
  const { t } = await getI18n();
  return (
    <AccountShell active="profile">
      <h1>{t("Profile")}</h1>
      <section className="acard">
        <ProfileForm firstName={customer.firstName ?? ""} lastName={customer.lastName ?? ""} />
        {/* These two sign the customer in, so they are not changed without a check */}
        <dl className="facts">
          {customer.email && <div><dt>{t("Email")}</dt><dd><bdi>{customer.email}</bdi></dd></div>}
          {customer.phone && <div><dt>{t("Mobile number")}</dt><dd><bdi dir="ltr">{customer.phone}</bdi></dd></div>}
        </dl>
        <p className="muted small">{t("This is how you sign in. To change it,")} <Link href="/contact">{t("talk to us")}</Link>.</p>
      </section>
    </AccountShell>
  );
}
