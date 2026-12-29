import { prisma } from "@imerbela/db";
import { Flash } from "@/components/Flash";
import { SettingsTabs } from "@/components/SettingsTabs";
import { saveCategoryAction } from "@/lib/actions/settings";

export const metadata = { title: "Categories" };

export default async function CategoriesSettings({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  const row = (c?: (typeof categories)[number]) => (
    <form key={c?.id ?? "new"} action={saveCategoryAction} className="row row--wrap category-row">
      <input type="hidden" name="id" value={c?.id ?? 0} />
      <label className="field"><span>Name</span><input name="name" defaultValue={c?.name} required /></label>
      <label className="field"><span>Arabic name</span><input name="nameAr" dir="rtl" defaultValue={c?.nameAr ?? ""} /></label>
      <label className="field"><span>Link name</span><input name="slug" defaultValue={c?.slug} /></label>
      <label className="field grow"><span>Description</span><input name="description" defaultValue={c?.description ?? ""} /></label>
      <label className="field field--xs"><span>Order</span><input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? categories.length + 1} /></label>
      <label className="check"><input type="checkbox" name="isVisible" defaultChecked={c?.isVisible ?? true} /> Visible</label>
      {c && <span className="muted small">{c._count.products} products</span>}
      <button className="btn btn--sm">{c ? "Save" : "Add category"}</button>
    </form>
  );
  return (
    <>
      <h1>Settings</h1>
      <SettingsTabs active="categories" />
      <Flash saved={sp.saved} error={sp.error} />
      <section className="panel">
        <h2>Categories</h2>
        {categories.map((c) => row(c))}
        <h3>New category</h3>
        {row()}
      </section>
    </>
  );
}
