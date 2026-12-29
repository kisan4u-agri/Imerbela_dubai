import Link from "next/link";
import { CONTENT_PAGES, getContentPage } from "@imerbela/orders";
import { Flash } from "@/components/Flash";
import { SettingsTabs } from "@/components/SettingsTabs";
import { savePageAction } from "@/lib/actions/settings";

export const metadata = { title: "Pages" };

export default async function PagesSettings({ searchParams }: { searchParams: Promise<{ page?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const slug = CONTENT_PAGES.some((p) => p.slug === sp.page) ? sp.page! : CONTENT_PAGES[0].slug;
  const page = (await getContentPage(slug))!;
  const storefront = process.env.STOREFRONT_URL ?? "http://localhost:3000";
  const href = `/policies/${slug}`;
  return (
    <>
      <h1>Settings</h1>
      <SettingsTabs active="pages" />
      <Flash saved={sp.saved} error={sp.error} />
      <div className="tabs tabs--sub">
        {CONTENT_PAGES.map((p) => <Link key={p.slug} href={`/settings/pages?page=${p.slug}`} className={p.slug === slug ? "is-active" : ""}>{p.title}</Link>)}
      </div>
      <form action={savePageAction} className="panel stack">
        <input type="hidden" name="slug" value={slug} />
        <label className="field"><span>Title</span><input name="title" defaultValue={page.title} /></label>
        <label className="field"><span>Content (HTML)</span><textarea name="html" rows={20} className="mono" defaultValue={page.html} /></label>
        <div className="row"><button className="btn">Save page</button><a href={storefront + href} target="_blank" rel="noreferrer">View page ↗</a></div>
      </form>
    </>
  );
}
