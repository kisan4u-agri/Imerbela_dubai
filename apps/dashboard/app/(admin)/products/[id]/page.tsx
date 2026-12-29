import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@imerbela/db";
import { availableQty, toAed, variantStockInclude } from "@imerbela/orders";
import { AudienceBadge, ProductStatusBadge, StockBadge } from "@/components/Badges";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Flash } from "@/components/Flash";
import {
  addComboComponentAction, deleteProductAction, deleteVariantAction, imageAction, saveVariantAction,
  updateComboComponentAction, updateProductAction, uploadImagesAction,
} from "@/lib/actions/products";

export const metadata = { title: "Edit product" };

export default async function ProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const product = Number.isInteger(id)
    ? await prisma.product.findUnique({
        where: { id },
        include: {
          images: { orderBy: { position: "asc" } },
          variants: { orderBy: { position: "asc" }, include: variantStockInclude },
          categories: true,
        },
      })
    : null;
  if (!product) notFound();
  const [categories, componentChoices, usedIn] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    product.kind === "COMBO"
      ? prisma.productVariant.findMany({ where: { comboItems: { none: {} }, productId: { not: product.id } }, include: { product: { select: { title: true } } }, orderBy: [{ productId: "asc" }, { position: "asc" }] })
      : Promise.resolve([]),
    prisma.comboComponent.findMany({ where: { componentVariant: { productId: product.id } }, include: { comboVariant: { include: { product: true } } } }),
  ]);
  const storefront = process.env.STOREFRONT_URL ?? "http://localhost:3000";
  const isCombo = product.kind === "COMBO";

  return (
    <>
      <Link href="/products" className="small">← Products</Link>
      <div className="page-head">
        <h1>{product.title} <ProductStatusBadge status={product.status} /> <AudienceBadge audience={product.audience} /></h1>
        {product.status === "ACTIVE" && <a href={`${storefront}/products/${product.slug}`} target="_blank" rel="noreferrer">View in store ↗</a>}
      </div>
      <Flash saved={sp.saved} error={sp.error} />

      <div className="two-col two-col--wide">
        <div>
          <form action={updateProductAction} className="panel stack" id="product-form">
            <input type="hidden" name="id" value={product.id} />
            <h2>Details</h2>
            <label className="field"><span>Title</span><input name="title" defaultValue={product.title} required /></label>
            <label className="field"><span>Arabic title</span><input name="titleAr" dir="rtl" defaultValue={product.titleAr ?? ""} /></label>
            <div className="row">
              <label className="field"><span>Short line under the name</span><input name="tagline" defaultValue={product.tagline ?? ""} /></label>
              <label className="field"><span>Arabic short line</span><input name="taglineAr" dir="rtl" defaultValue={product.taglineAr ?? ""} /></label>
            </div>
            <label className="field"><span>Description (HTML)</span><textarea name="descriptionHtml" rows={10} defaultValue={product.descriptionHtml} className="mono" /></label>
            <label className="field"><span>Arabic description (HTML)</span><textarea name="descriptionHtmlAr" dir="rtl" rows={8} defaultValue={product.descriptionHtmlAr ?? ""} className="mono" /></label>
            <div className="row">
              <label className="field"><span>Option name (e.g. Size)</span><input name="optionName" defaultValue={product.optionNames[0] ?? ""} /></label>
              <label className="field"><span>Tags (comma separated)</span><input name="tags" defaultValue={product.tags.join(", ")} /></label>
            </div>
            <h3>Search engines</h3>
            <label className="field"><span>Page title</span><input name="seoTitle" defaultValue={product.seoTitle ?? ""} /></label>
            <label className="field"><span>Meta description</span><textarea name="seoDescription" rows={2} defaultValue={product.seoDescription ?? ""} /></label>
            <label className="field"><span>Link (URL handle)</span><input name="slug" defaultValue={product.slug} /></label>
          </form>

          <section className="panel">
            <h2>Images</h2>
            <div className="images">
              {product.images.map((img, n) => (
                <div key={img.id} className="image-tile">
                  <img src={img.url} alt={img.alt} />
                  {n === 0 && <span className="pill pill--blue">Main</span>}
                  <form action={imageAction} className="image-tile__actions">
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="imageId" value={img.id} />
                    <button name="op" value="up" disabled={n === 0} title="Move left">←</button>
                    <button name="op" value="first" disabled={n === 0} title="Make main">★</button>
                    <button name="op" value="down" disabled={n === product.images.length - 1} title="Move right">→</button>
                    <button name="op" value="delete" title="Delete" className="red">✕</button>
                  </form>
                </div>
              ))}
            </div>
            <form action={uploadImagesAction} className="row upload">
              <input type="hidden" name="productId" value={product.id} />
              <input type="file" name="images" accept="image/*" multiple required />
              <button className="btn btn--outline">Upload</button>
            </form>
          </section>

          {([["CUSTOMER", "Customer packs"], ["DEALER", "Dealer packs"]] as const).map(([side, head]) => {
            const packs = product.variants.filter((v) => v.audience === side);
            const hidden = product.audience === (side === "DEALER" ? "CUSTOMER_ONLY" : "DEALER_ONLY");
            return (
          <section key={side} className={`panel panel--${side.toLowerCase()}`}>
            <h2>{head} {isCombo && <span className="muted small">· price is the combo price; stock comes from the contents</span>}</h2>
            <p className="muted small">{side === "DEALER" ? "Only approved dealers see these packs and prices." : "Everyone who is not an approved dealer sees these."}</p>
            {!packs.length && <p className="small">{hidden ? "This product is not sold to this group. Change “Sold to” first if you want to add packs here." : "No packs yet, so this group can't see the product."}</p>}
            {packs.map((v) => (
              <div key={v.id} className="variant">
                <form action={saveVariantAction} className="variant__form">
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="variantId" value={v.id} />
                  <input type="hidden" name="audience" value={v.audience} />
                  <div className="row row--wrap">
                    <label className="field"><span>Name</span><input name="title" defaultValue={v.title} /></label>
                    <label className="field"><span>SKU</span><input name="sku" defaultValue={v.sku} required /></label>
                    <label className="field field--sm"><span>Price (AED)</span><input name="price" type="number" step="0.01" min="0" defaultValue={toAed(v.price)} required /></label>
                    <label className="field field--sm"><span>Price before discount</span><input name="compareAtPrice" type="number" step="0.01" min="0" defaultValue={toAed(v.compareAtPrice)} /></label>
                    <label className="field field--sm"><span>Cost</span><input name="costPrice" type="number" step="0.01" min="0" defaultValue={toAed(v.costPrice)} /></label>
                    {!isCombo && <label className="field field--sm"><span>Stock</span><input name="stockQty" type="number" defaultValue={v.stockQty} /><input type="hidden" name="stockWas" value={v.stockQty} /></label>}
                    <label className="field field--sm"><span>Pieces in pack</span><input name="unitsPerPack" type="number" min="1" defaultValue={v.unitsPerPack} /></label>
                    <label className="field field--sm"><span>Minimum order</span><input name="minOrderQty" type="number" min="1" defaultValue={v.minOrderQty} /></label>
                    <label className="field field--sm"><span>Weight (g)</span><input name="weightGrams" type="number" min="0" defaultValue={v.weightGrams ?? ""} /></label>
                    <label className="field field--sm"><span>Position</span><input name="position" type="number" min="1" defaultValue={v.position} /></label>
                    <label className="field"><span>Image</span>
                      <select name="imageId" defaultValue={v.imageId ?? ""}>
                        <option value="">Main image</option>
                        {product.images.map((img, n) => <option key={img.id} value={img.id}>Image {n + 1}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="row row--wrap">
                    {!isCombo && <label className="check"><input type="checkbox" name="trackInventory" defaultChecked={v.trackInventory} /> Track stock</label>}
                    <label className="check"><input type="checkbox" name="allowBackorder" defaultChecked={v.allowBackorder} /> Keep selling when out of stock</label>
                    <label className="check"><input type="checkbox" name="isSellable" defaultChecked={v.isSellable} /> Sold on its own <span className="muted small">(off = only inside combos)</span></label>
                    <StockBadge qty={availableQty(v)} />
                    <button className="btn btn--sm">Save pack</button>
                  </div>
                </form>
                <form action={deleteVariantAction} className="variant__delete">
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="variantId" value={v.id} />
                  <ConfirmButton message={`Delete pack "${v.title}"?`} className="link red">Delete pack</ConfirmButton>
                </form>

                {isCombo && (
                  <div className="combo">
                    <h4>Contents of “{v.title}”</h4>
                    {v.comboItems.length === 0 && <p className="muted small">Empty. Add the products this combo contains.</p>}
                    {v.comboItems.map((c) => (
                      <form key={c.id} action={updateComboComponentAction} className="row combo__line">
                        <input type="hidden" name="productId" value={product.id} />
                        <input type="hidden" name="componentId" value={c.id} />
                        <span className="grow">{c.componentVariant.product.title.slice(0, 60)} <span className="muted">({c.componentVariant.title})</span> <StockBadge qty={availableQty(c.componentVariant)} /></span>
                        <label className="field field--xs"><span>Qty</span><input name="quantity" type="number" min="1" defaultValue={c.quantity} /></label>
                        <label className="check"><input type="checkbox" name="isFree" defaultChecked={c.isFree} /> Free</label>
                        <button className="btn btn--sm btn--outline">Update</button>
                        <button className="link red" name="remove" value="1">Remove</button>
                      </form>
                    ))}
                    <form action={addComboComponentAction} className="row combo__add">
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="comboVariantId" value={v.id} />
                      <select name="componentVariantId" required className="grow" defaultValue="">
                        <option value="" disabled>Add a product…</option>
                        {componentChoices.map((cv) => <option key={cv.id} value={cv.id}>{cv.product.title.slice(0, 60)} · {cv.title}{cv.audience === "DEALER" ? " (dealer pack)" : ""}{cv.isSellable ? "" : " (combo only)"}</option>)}
                      </select>
                      <label className="field field--xs"><span>Qty</span><input name="quantity" type="number" min="1" defaultValue={1} /></label>
                      <label className="check"><input type="checkbox" name="isFree" /> Free</label>
                      <button className="btn btn--sm">Add</button>
                    </form>
                  </div>
                )}
              </div>
            ))}

            {!hidden && <details className="add-variant">
              <summary>+ Add {side === "DEALER" ? "dealer" : "customer"} pack</summary>
              <form action={saveVariantAction} className="row row--wrap">
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="audience" value={side} />
                <input type="hidden" name="isSellable" value="on" />
                <input type="hidden" name="trackInventory" value="on" />
                <label className="field"><span>Name (e.g. {side === "DEALER" ? "Case of 12" : "300 ml"})</span><input name="title" required /></label>
                <label className="field"><span>SKU</span><input name="sku" required /></label>
                <label className="field field--sm"><span>Price (AED)</span><input name="price" type="number" step="0.01" min="0" required /></label>
                <label className="field field--sm"><span>Pieces in pack</span><input name="unitsPerPack" type="number" min="1" defaultValue={1} /></label>
                <label className="field field--sm"><span>Minimum order</span><input name="minOrderQty" type="number" min="1" defaultValue={1} /></label>
                {!isCombo && <label className="field field--sm"><span>Stock</span><input name="stockQty" type="number" defaultValue={0} /></label>}
                <input type="hidden" name="position" value={product.variants.length + 1} />
                <button className="btn btn--sm">Add pack</button>
              </form>
            </details>}
          </section>
            );
          })}
        </div>

        <div>
          <section className="panel stack">
            <h2>Status</h2>
            <select name="status" form="product-form" defaultValue={product.status}>
              <option value="ACTIVE">Active (visible in the shop)</option>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="ARCHIVED">Archived (hidden)</option>
            </select>
            <label className="field"><span>Type</span>
              <select name="kind" form="product-form" defaultValue={product.kind}>
                <option value="SIMPLE">Single product</option>
                <option value="COMBO">Combo</option>
              </select>
            </label>
            <label className="field"><span>Sold to</span>
          <select name="audience" form="product-form" defaultValue={product.audience}>
            <option value="BOTH">Customers and dealers</option>
            <option value="CUSTOMER_ONLY">Customers only</option>
            <option value="DEALER_ONLY">Dealers only</option>
          </select>
        </label>
            <label className="field"><span>Position in the shop (lower shows first)</span><input name="sortOrder" type="number" form="product-form" defaultValue={product.sortOrder} /></label>
            <fieldset className="field">
              <span>Categories</span>
              {categories.map((c) => (
                <label key={c.id} className="check"><input type="checkbox" form="product-form" name="categoryIds" value={c.id} defaultChecked={product.categories.some((pc) => pc.categoryId === c.id)} /> {c.name}</label>
              ))}
            </fieldset>
            <div className="row">
              <label className="field"><span>VAT %</span><input name="vatRate" form="product-form" type="number" step="0.01" defaultValue={String(product.vatRate)} /></label>
              <label className="field"><span>HSN code</span><input name="hsnCode" form="product-form" defaultValue={product.hsnCode ?? ""} /></label>
            </div>
            <button className="btn btn--block" form="product-form">Save product</button>
          </section>

          {usedIn.length > 0 && (
            <section className="panel">
              <h2>Used in combos</h2>
              <ul className="list">
                {usedIn.map((u) => <li key={u.id}><Link href={`/products/${u.comboVariant.productId}`}>{u.comboVariant.product.title.slice(0, 50)}</Link> <span className="muted small">{u.quantity} × {u.isFree ? "free" : ""}</span></li>)}
              </ul>
            </section>
          )}

          <section className="panel">
            <h2>Delete</h2>
            <p className="muted small">Products with past orders are archived instead, so order history stays intact.</p>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmButton message="Delete this product?" className="btn btn--danger btn--sm">Delete product</ConfirmButton>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
