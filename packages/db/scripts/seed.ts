/**
 * Fills an empty database with the starting catalogue.
 *   pnpm db:seed            does nothing if there are products already
 *   pnpm db:seed --reset    wipes products, carts and orders first (never use on a live shop)
 */
import { PrismaClient } from "@prisma/client";
import { CATEGORIES, PRODUCTS, SAMPLE_STORES, type SeedProduct, type SeedVariant } from "./catalogue";

const prisma = new PrismaClient();
const fils = (aed: number) => Math.round(aed * 100);
const img = (name: string) => `/media/products/${name}.webp`;
const html = (intro: string, points: string[], howToTitle: string, howTo?: string) =>
  `<p>${intro}</p><ul>${points.map((p) => `<li>${p}</li>`).join("")}</ul>${howTo ? `<h3>${howToTitle}</h3><p>${howTo}</p>` : ""}`;

async function createProduct(p: SeedProduct, sortOrder: number, categoryIds: Map<string, number>, skuIds: Map<string, number>) {
  const product = await prisma.product.create({
    data: {
      slug: p.slug, title: p.title, titleAr: p.titleAr, tagline: p.tagline, taglineAr: p.taglineAr, sortOrder,
      audience: p.audience, status: p.status ?? "ACTIVE", tags: p.tags, optionNames: p.option ? [p.option] : [],
      kind: p.customer.some((v) => v.contains) ? "COMBO" : "SIMPLE",
      descriptionHtml: html(p.intro, p.points, "How to use", p.howTo), descriptionHtmlAr: html(p.introAr, p.pointsAr, "طريقة الاستخدام", p.howToAr),
      categories: { create: p.categories.map((c) => ({ categoryId: categoryIds.get(c)! })) },
      images: { create: p.images.map((name, n) => ({ url: img(name), alt: p.title, position: n + 1 })) },
    },
    include: { images: true },
  });
  const add = async (v: SeedVariant, audience: "CUSTOMER" | "DEALER", n: number) => {
    const row = await prisma.productVariant.create({
      data: {
        productId: product.id, audience, sku: v.sku, title: v.title, options: v.title === "Default" ? [] : [v.title],
        price: fils(v.price), compareAtPrice: v.was ? fils(v.was) : null, unitsPerPack: v.units ?? 1, minOrderQty: v.min ?? 1,
        weightGrams: v.grams, position: n + 1, isSellable: !v.hidden, trackInventory: !v.contains, stockQty: v.stock,
        imageId: product.images.find((i) => v.image && i.url === img(v.image))?.id,
        stockMoves: v.stock ? { create: { change: v.stock, reason: "RESTOCK", note: "Opening stock" } } : undefined,
      },
    });
    skuIds.set(v.sku, row.id);
  };
  for (const [n, v] of p.customer.entries()) await add(v, "CUSTOMER", n);
  for (const [n, v] of p.dealer.entries()) await add(v, "DEALER", n);
}

/** Product photos on a peach background were replaced by cut-outs that sit on the light green theme. Safe to run again. */
async function useCutOuts() {
  for (const url of new Set(PRODUCTS.flatMap((p) => p.images).filter((n) => n.endsWith("-cut")).map(img))) {
    await prisma.productImage.updateMany({ where: { url: url.replace("-cut.webp", ".webp") }, data: { url } });
  }
}

async function main() {
  if (!(await prisma.store.count())) await prisma.store.createMany({ data: SAMPLE_STORES.map((s, n) => ({ ...s, sortOrder: n + 1 })) });
  await useCutOuts();
  if (process.argv.includes("--reset")) {
    await prisma.$transaction([
      prisma.order.deleteMany(), prisma.cart.deleteMany(), prisma.comboComponent.deleteMany(), prisma.product.deleteMany(), prisma.category.deleteMany(),
    ]);
  } else if (await prisma.product.count()) {
    console.log("The products are already there, so no products were added. Use --reset to start again.");
    return;
  }
  const categoryIds = new Map<string, number>();
  for (const [n, c] of CATEGORIES.entries()) categoryIds.set(c.slug, (await prisma.category.create({ data: { ...c, sortOrder: n + 1 } })).id);
  const skuIds = new Map<string, number>();
  for (const [n, p] of PRODUCTS.entries()) await createProduct(p, n + 1, categoryIds, skuIds);
  for (const v of PRODUCTS.flatMap((p) => p.customer)) {
    for (const [n, [sku, quantity, isFree]] of (v.contains ?? []).entries()) {
      await prisma.comboComponent.create({ data: { comboVariantId: skuIds.get(v.sku)!, componentVariantId: skuIds.get(sku)!, quantity, isFree: !!isFree, position: n + 1 } });
    }
  }
  console.log(`Added ${PRODUCTS.length} products and ${skuIds.size} variants.`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
