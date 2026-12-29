import Link from "next/link";
import { prisma } from "@imerbela/db";
import { Flash } from "@/components/Flash";
import { createProductAction } from "@/lib/actions/products";

export const metadata = { title: "Add product" };

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <Link href="/products" className="small">← Products</Link>
      <h1>Add product</h1>
      <Flash error={error} />
      <form action={createProductAction} className="panel stack narrow">
        <label className="field"><span>Title</span><input name="title" required autoFocus /></label>
        <fieldset className="field">
          <span>Type</span>
          <label className="check"><input type="radio" name="kind" value="SIMPLE" defaultChecked /> Single product (has its own stock)</label>
          <label className="check"><input type="radio" name="kind" value="COMBO" /> Combo (made of other products; stock comes from them)</label>
        </fieldset>
        <label className="field"><span>Sold to</span>
          <select name="audience">
            <option value="BOTH">Customers and dealers</option>
            <option value="CUSTOMER_ONLY">Customers only</option>
            <option value="DEALER_ONLY">Dealers only</option>
          </select>
        </label>
        <div className="row">
          <label className="field"><span>Price (AED, with VAT)</span><input name="price" type="number" step="0.01" min="0" required /></label>
          <label className="field"><span>SKU (optional)</span><input name="sku" /></label>
        </div>
        <fieldset className="field">
          <span>Categories</span>
          {categories.map((c) => <label key={c.id} className="check"><input type="checkbox" name="categoryIds" value={c.id} /> {c.name}</label>)}
        </fieldset>
        <button className="btn">Create draft</button>
        <p className="muted small">The price is for the first customer pack (or the first dealer pack if it is for dealers only). You can add images, more packs, combo contents and the description on the next page.</p>
      </form>
    </>
  );
}
