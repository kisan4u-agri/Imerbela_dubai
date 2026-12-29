/**
 * Carts are found by a random token kept in a cookie, for guests and signed-in buyers alike.
 * When someone signs in, the guest cart is merged into their saved cart (see mergeCartOnLogin).
 * A cart only ever sells variants of the buyer's own side (customer or dealer).
 */
import { randomBytes } from "node:crypto";
import { prisma, type BuyerRole, type Prisma } from "@imerbela/db";
import { availableQty, purchasableQty, variantStockInclude } from "./availability";
import { canBuy, variantAudienceFor } from "./buyer";
import { freeShippingFrom, shippingFee, vatTotal } from "./pricing";
import type { StoreSettings } from "./settings";

export const CART_COOKIE = "imbd_cart";

export const cartInclude = {
  items: {
    orderBy: { id: "asc" as const },
    include: {
      variant: {
        include: {
          ...variantStockInclude,
          image: true,
          product: { include: { images: { orderBy: { position: "asc" as const }, take: 1 } } },
        },
      },
    },
  },
} satisfies Prisma.CartInclude;

export type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export async function getCart(token: string | null | undefined): Promise<CartWithItems | null> {
  if (!token) return null;
  return prisma.cart.findUnique({ where: { token }, include: cartInclude });
}

export async function createCart(customerId?: number | null) {
  return prisma.cart.create({ data: { token: randomBytes(18).toString("base64url"), customerId: customerId ?? null } });
}

export class CartError extends Error {}

/** Adds to the cart, never past what is in stock and never below the minimum order quantity. */
export async function addToCart(cartId: number, variantId: number, quantity: number, buyer: BuyerRole): Promise<number> {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId }, include: { ...variantStockInclude, product: true } });
  if (!variant || !canBuy(variant, buyer)) throw new CartError("This product is not available.");
  const max = purchasableQty(variant, buyer);
  if (max < variant.minOrderQty) throw new CartError("Sorry, this item is out of stock.");
  const existing = await prisma.cartItem.findUnique({ where: { cartId_variantId: { cartId, variantId } } });
  const qty = Math.min(Math.max((existing?.quantity ?? 0) + Math.max(1, quantity), variant.minOrderQty), max);
  await prisma.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId } },
    update: { quantity: qty },
    create: { cartId, variantId, quantity: qty },
  });
  await prisma.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });
  return qty;
}

/** 0 removes the line. Anything below the minimum order quantity is raised to it. */
export async function setCartItemQty(cartId: number, variantId: number, quantity: number, buyer: BuyerRole) {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { cartId, variantId } });
    return;
  }
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId }, include: variantStockInclude });
  if (!variant) return;
  await prisma.cartItem.updateMany({
    where: { cartId, variantId },
    data: { quantity: Math.max(variant.minOrderQty, Math.min(quantity, purchasableQty(variant, buyer))) },
  });
}

/**
 * On sign-in: fold the guest cart (cookie) into the buyer's latest cart, then drop lines
 * from the other side (a dealer's guest cart holds customer packs they can't buy).
 * Returns the token the cookie should hold from now on.
 */
export async function mergeCartOnLogin(guestToken: string | null | undefined, customerId: number, buyer: BuyerRole): Promise<string> {
  const guest = guestToken ? await prisma.cart.findUnique({ where: { token: guestToken }, include: { items: true } }) : null;
  const saved = await prisma.cart.findFirst({
    where: { customerId, ...(guest ? { id: { not: guest.id } } : {}) },
    orderBy: { updatedAt: "desc" },
    include: { items: true },
  });
  let cart: { id: number; token: string };
  if (guest && (!guest.customerId || guest.customerId === customerId)) {
    if (!saved) {
      cart = await prisma.cart.update({ where: { id: guest.id }, data: { customerId } });
    } else {
      for (const item of guest.items) {
        const match = saved.items.find((i) => i.variantId === item.variantId);
        await prisma.cartItem.upsert({
          where: { cartId_variantId: { cartId: saved.id, variantId: item.variantId } },
          update: { quantity: Math.max(match?.quantity ?? 0, item.quantity) },
          create: { cartId: saved.id, variantId: item.variantId, quantity: item.quantity },
        });
      }
      await prisma.cart.delete({ where: { id: guest.id } });
      cart = saved;
    }
  } else {
    cart = saved ?? (await createCart(customerId));
  }
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id, variant: { audience: { not: variantAudienceFor(buyer) } } } });
  return cart.token;
}

export type CartLine = {
  variantId: number;
  slug: string;
  title: string;
  titleAr: string | null;
  variantTitle: string | null;
  image: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  unitsPerPack: number;
  quantity: number;
  lineTotal: number;
  minQty: number;
  maxQty: number;
  available: boolean;
  includes: { quantity: number; title: string; titleAr: string | null; variantTitle: string; isFree: boolean }[];
};

export type CartSummary = {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
  freeShippingFrom: number;
  freeShippingRemaining: number;
  hasUnavailable: boolean;
};

export function summarizeCart(cart: CartWithItems | null, settings: StoreSettings, buyer: BuyerRole): CartSummary {
  // Lines from the other side (account just became a dealer) are left out rather than shown at the wrong price
  const items = (cart?.items ?? []).filter((i) => i.variant.audience === variantAudienceFor(buyer));
  const lines: CartLine[] = items.map((item) => {
    const v = item.variant;
    return {
      variantId: v.id,
      slug: v.product.slug,
      title: v.product.title,
      titleAr: v.product.titleAr,
      variantTitle: v.title === "Default" ? null : v.title,
      image: v.image?.url ?? v.product.images[0]?.url ?? null,
      unitPrice: v.price,
      compareAtPrice: v.compareAtPrice,
      unitsPerPack: v.unitsPerPack,
      quantity: item.quantity,
      lineTotal: v.price * item.quantity,
      minQty: v.minOrderQty,
      maxQty: purchasableQty(v, buyer),
      available: canBuy(v, buyer) && availableQty(v) >= item.quantity && item.quantity >= v.minOrderQty,
      includes: v.comboItems.map((c) => ({ quantity: c.quantity, title: c.componentVariant.product.title, titleAr: c.componentVariant.product.titleAr, variantTitle: c.componentVariant.title, isFree: c.isFree })),
    };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = shippingFee(subtotal, buyer, settings);
  const from = freeShippingFrom(buyer, settings);
  return {
    lines,
    itemCount: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    shipping,
    vat: vatTotal(items.map((i) => ({ amount: i.variant.price * i.quantity, vatRate: Number(i.variant.product.vatRate) })), shipping, settings),
    total: subtotal + shipping,
    freeShippingFrom: from,
    freeShippingRemaining: subtotal > 0 ? Math.max(0, from - subtotal) : 0,
    hasUnavailable: lines.some((l) => !l.available),
  };
}
