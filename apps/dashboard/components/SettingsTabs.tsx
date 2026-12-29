import Link from "next/link";

export function SettingsTabs({ active }: { active: "store" | "pages" | "categories" }) {
  return (
    <div className="tabs">
      <Link href="/settings" className={active === "store" ? "is-active" : ""}>Store</Link>
      <Link href="/settings/categories" className={active === "categories" ? "is-active" : ""}>Categories</Link>
      <Link href="/settings/pages" className={active === "pages" ? "is-active" : ""}>Pages</Link>
    </div>
  );
}
