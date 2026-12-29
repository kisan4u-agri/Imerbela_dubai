import Link from "next/link";
import { prisma, type ProductStatus } from "@imerbela/db";
import { availableQty, formatPrice, variantStockInclude } from "@imerbela/orders";
import { AudienceBadge, ProductStatusBadge, StockBadge } from "@/components/Badges";
import { Flash } from "@/components/Flash";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const products = await prisma.product.findMany({
    where: {
      ...(sp.status ? { status: sp.status as ProductStatus } : {}),
      ...(sp.q ? { title: { contains: sp.q, mode: "insensitive" } } : {}),
    },
    orderBy: [{ status: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      variants: { where: { isSellable: true }, orderBy: { position: "asc" }, include: variantStockInclude },
      categories: { include: { category: true } },
    },
  });

  return (
    <>
      <div className="page-head">
        <h1>Products</h1>
        <Link href="/products/new" className="btn">Add product</Link>
      </div>
      <Flash saved={sp.saved} error={sp.error} />
      <form className="filters">
        <input name="q" defaultValue={sp.q} placeholder="Search products" />
        <select name="status" defaultValue={sp.status ?? ""}>
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="ARCHIVED">Archived</option>
        </select>
        <button className="btn btn--outline">Filter</button>
      </form>
      <section className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th></th><th>Product</th><th>Status</th><th>Sold to</th><th>Category</th><th>Customer packs</th><th>Dealer packs</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const side = (audience: "CUSTOMER" | "DEALER") => {
                  const packs = p.variants.filter((v) => v.audience === audience);
                  if (!packs.length) return <td className="muted">–</td>;
                  return <td className="nowrap">{packs.length > 1 && <span className="muted small">from </span>}{formatPrice(Math.min(...packs.map((v) => v.price)))}<div><StockBadge qty={packs.reduce((s, v) => s + availableQty(v), 0)} /></div></td>;
                };
                return (
                  <tr key={p.id}>
                    <td className="thumb">{p.images[0] && <img src={p.images[0].url} alt="" />}</td>
                    <td><Link href={`/products/${p.id}`} className="strong">{p.title}</Link>{p.kind === "COMBO" && <div className="muted small">Combo</div>}</td>
                    <td><ProductStatusBadge status={p.status} /></td>
                    <td><AudienceBadge audience={p.audience} /></td>
                    <td className="small">{p.categories.map((c) => c.category.name).join(", ")}</td>
                    {side("CUSTOMER")}
                    {side("DEALER")}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
