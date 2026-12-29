import Link from "next/link";
import { prisma } from "@imerbela/db";
import { availableQty, variantStockInclude } from "@imerbela/orders";
import { StockBadge } from "@/components/Badges";
import { Flash } from "@/components/Flash";
import { dateTime } from "@/lib/date";
import { setStockAction } from "@/lib/actions/inventory";

export const metadata = { title: "Inventory" };

const REASON: Record<string, string> = { ORDER: "Sold", ORDER_CANCELLED: "Order cancelled", RETURN: "Returned", ADJUSTMENT: "Adjusted", RESTOCK: "Restocked" };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; all?: string; side?: string }> }) {
  const sp = await searchParams;
  const [variants, moves] = await Promise.all([
    prisma.productVariant.findMany({
      where: { ...(sp.all ? {} : { product: { status: "ACTIVE" } }), ...(sp.side === "DEALER" || sp.side === "CUSTOMER" ? { audience: sp.side } : {}) },
      include: { ...variantStockInclude, product: { select: { title: true, status: true } } },
      orderBy: [{ product: { title: "asc" } }, { audience: "asc" }, { position: "asc" }],
    }),
    prisma.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { variant: { include: { product: { select: { title: true } } } }, order: true, admin: true } }),
  ]);
  const stocked = variants.filter((v) => v.comboItems.length === 0);
  const combos = variants.filter((v) => v.comboItems.length > 0);

  return (
    <>
      <div className="page-head">
        <h1>Inventory</h1>
        <Link href={sp.all ? "/inventory" : "/inventory?all=1"}>{sp.all ? "Only active products" : "Include drafts and archived"}</Link>
      </div>
      <div className="tabs">
        {[["", "All packs"], ["CUSTOMER", "Customer packs"], ["DEALER", "Dealer packs"]].map(([k, l]) => <Link key={k} href={`/inventory${k ? `?side=${k}` : ""}`} className={(sp.side ?? "") === k ? "is-active" : ""}>{l}</Link>)}
      </div>
      <Flash saved={sp.saved} error={sp.error} />
      <section className="panel">
        <h2>Stock on hand</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Product</th><th>SKU</th><th>On hand</th><th>Change stock</th></tr></thead>
            <tbody>
              {stocked.map((v) => (
                <tr key={v.id}>
                  <td><Link href={`/products/${v.productId}`}>{v.product.title.slice(0, 60)}</Link><div className="muted small">{v.title}{!v.isSellable && " · combo only"} {v.audience === "DEALER" && <span className="pill pill--dealer">Dealer</span>}</div></td>
                  <td className="small">{v.sku}</td>
                  <td>{v.trackInventory ? <b className={v.stockQty <= 0 ? "red" : ""}>{v.stockQty}</b> : <span className="muted small">not tracked</span>}{v.allowBackorder && <div className="muted tiny">sells when out</div>}</td>
                  <td>
                    {v.trackInventory && (
                      <form action={setStockAction} className="row stock-form">
                        <input type="hidden" name="variantId" value={v.id} />
                        <input type="hidden" name="returnTo" value={sp.all ? "/inventory?all=1" : sp.side ? `/inventory?side=${sp.side}` : "/inventory"} />
                        <select name="mode" defaultValue="add"><option value="add">Add</option><option value="set">Set to</option></select>
                        <input name="amount" type="number" required placeholder="0" />
                        <input name="note" placeholder="Note (optional)" />
                        <button className="btn btn--sm">Save</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Combos</h2>
        <p className="muted small">Combos have no stock of their own. They can be sold as long as every item inside is in stock.</p>
        <table className="table">
          <tbody>
            {combos.map((v) => (
              <tr key={v.id}>
                <td><Link href={`/products/${v.productId}`}>{v.product.title.slice(0, 60)}</Link><div className="muted small">{v.title}</div></td>
                <td className="small">{v.comboItems.map((c) => `${c.quantity} × ${c.componentVariant.product.title.slice(0, 30)} (${c.componentVariant.title})${c.isFree ? " free" : ""}`).join(" + ")}</td>
                <td><StockBadge qty={availableQty(v)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Recent stock changes</h2>
        <table className="table">
          <tbody>
            {moves.map((m) => (
              <tr key={m.id}>
                <td className="nowrap small">{dateTime(m.createdAt)}</td>
                <td>{m.variant.product.title.slice(0, 45)} <span className="muted small">{m.variant.title}</span></td>
                <td className={m.change < 0 ? "red" : "green"}>{m.change > 0 ? "+" : ""}{m.change}</td>
                <td className="small">{REASON[m.reason]}{m.order && <> · <Link href={`/orders/${m.order.id}`}>#{m.order.orderNumber}</Link></>}{m.admin && ` · ${m.admin.name}`}{m.note && ` · ${m.note}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
