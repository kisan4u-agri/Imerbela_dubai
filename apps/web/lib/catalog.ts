import { cache } from "react";
import { prisma, type BuyerRole, type Prisma } from "@imerbela/db";
import { availableQty, productAudiencesFor, variantAudienceFor, variantStockInclude } from "@imerbela/orders";

/** Every storefront query is scoped to the buyer's side here: dealers never load customer variants and the other way round. */
const cardInclude = (buyer: BuyerRole) =>
  ({
    images: { orderBy: { position: "asc" as const } },
    categories: { include: { category: true } },
    variants: { where: { isSellable: true, audience: variantAudienceFor(buyer) }, orderBy: { position: "asc" as const }, include: { ...variantStockInclude, image: true } },
  }) satisfies Prisma.ProductInclude;

const visible = (buyer: BuyerRole): Prisma.ProductWhereInput => ({
  status: "ACTIVE",
  audience: { in: productAudiencesFor(buyer) },
  variants: { some: { isSellable: true, audience: variantAudienceFor(buyer) } },
});

export type ProductCardData = Prisma.ProductGetPayload<{ include: ReturnType<typeof cardInclude> }>;

/** "Shop by need" filters, matched on product tags. */
export const NEEDS = [
  { slug: "dandruff", label: "Dandruff", image: "/media/products/neem-shampoo-300.webp", tone: "stone" },
  { slug: "hair-fall", label: "Hair fall", image: "/media/products/neem-serum-2.webp", tone: "stone" },
  { slug: "frizz", label: "Dry, frizzy hair", image: "/media/products/neem-conditioner-300.webp", tone: "stone" },
  { slug: "pain", label: "Joints and muscles", image: "/media/products/red-heat-60.webp", tone: "peach" },
  { slug: "cold", label: "Cold and headache", image: "/media/products/nabuz-1.webp", tone: "peach" },
] as const;

export const SORTS = [
  { key: "", label: "Featured" },
  { key: "price-asc", label: "Price, low to high" },
  { key: "price-desc", label: "Price, high to low" },
  { key: "newest", label: "Newest" },
] as const;

export async function listProducts(buyer: BuyerRole, opts: { category?: string; need?: string; q?: string; sort?: string } = {}) {
  const q = opts.q?.trim();
  const products = await prisma.product.findMany({
    where: {
      AND: [
        visible(buyer),
        opts.category ? { categories: { some: { category: { slug: opts.category } } } } : {},
        opts.need ? { tags: { has: opts.need.replace(/-/g, " ") } } : {},
        q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { titleAr: { contains: q } }, { tagline: { contains: q, mode: "insensitive" } }, { tags: { has: q.toLowerCase() } }] } : {},
      ],
    },
    include: cardInclude(buyer),
    orderBy: opts.sort === "newest" ? { createdAt: "desc" } : [{ sortOrder: "asc" }, { id: "asc" }],
  });
  const low = (p: ProductCardData) => Math.min(...p.variants.map((v) => v.price));
  if (opts.sort === "price-asc") products.sort((a, b) => low(a) - low(b));
  if (opts.sort === "price-desc") products.sort((a, b) => low(b) - low(a));
  return products;
}

export const getProduct = cache((slug: string, buyer: BuyerRole) =>
  prisma.product.findFirst({ where: { slug, ...visible(buyer) }, include: cardInclude(buyer) }),
);

export const getCategories = cache((buyer: BuyerRole) =>
  prisma.category.findMany({ where: { isVisible: true, products: { some: { product: visible(buyer) } } }, orderBy: { sortOrder: "asc" } }),
);

export const inStock = (v: ProductCardData["variants"][number]) => availableQty(v) >= v.minOrderQty;
