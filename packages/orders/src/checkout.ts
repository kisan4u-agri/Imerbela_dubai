/**
 * Turning a cart into an order. Stock is taken at once, for both payment methods.
 *   Cash on Delivery: the order is CONFIRMED straight away.
 *   Bank transfer (dealers): the order waits as PENDING until the admin confirms the money arrived.
 */
import { prisma, type BuyerRole, type Prisma } from "@imerbela/db";
import { availableQty } from "./availability";
import { canBuy, variantAudienceFor } from "./buyer";
import { cartInclude } from "./cart";
import { sendOrderConfirmation } from "./email";
import { emirateName } from "./emirates";
import { shippingFee, vatTotal } from "./pricing";
import { getSettings, type StoreSettings } from "./settings";
import { deductOrderStock, StockError } from "./stock";

export type ShippingAddressInput = { name: string; line1: string; line2?: string | null; area: string; emirateCode: string; phone: string };
export type CheckoutPayment = "COD" | "BANK_TRANSFER";
export type PlaceOrderInput = {
  cartToken: string;
  customerId?: number | null;
  email: string;
  phone: string;
  address: ShippingAddressInput;
  paymentMethod: CheckoutPayment;
  note?: string | null;
  saveAddress?: boolean;
};

export class CheckoutError extends Error {}

export function paymentMethodsFor(buyer: BuyerRole, s: StoreSettings): CheckoutPayment[] {
  const list: CheckoutPayment[] = [];
  if (buyer === "DEALER" ? s.payments.dealerCod : s.payments.cod) list.push("COD");
  if (buyer === "DEALER" && s.payments.bankTransfer) list.push("BANK_TRANSFER");
  return list;
}

/** Next order number from the "orders" setting, bumped in the same transaction (the row lock keeps it unique). */
async function nextOrderNumber(tx: Prisma.TransactionClient, s: StoreSettings): Promise<number> {
  await tx.setting.createMany({ data: [{ key: "orders", value: s.orders }], skipDuplicates: true });
  const [row] = await tx.$queryRaw<{ n: number }[]>`
    UPDATE "Setting"
    SET value = jsonb_set(value, '{nextNumber}', to_jsonb(GREATEST((value->>'nextNumber')::int, (SELECT COALESCE(MAX("orderNumber"), 0) + 1 FROM "Order")) + 1)), "updatedAt" = now()
    WHERE key = 'orders'
    RETURNING (value->>'nextNumber')::int - 1 AS n`;
  return row.n;
}

/** Guest checkout: attach to an existing customer by email or phone, or create one (they can sign in later with a code). */
async function resolveCustomer(tx: Prisma.TransactionClient, email: string, phone: string, name: string): Promise<number> {
  const found = (await tx.customer.findUnique({ where: { email } })) ?? (await tx.customer.findUnique({ where: { phone } }));
  if (found) return found.id;
  const [firstName, ...rest] = name.trim().split(/\s+/);
  return (await tx.customer.create({ data: { email, phone, firstName, lastName: rest.join(" ") || null } })).id;
}

export async function placeOrder(input: PlaceOrderInput) {
  const email = input.email.trim().toLowerCase();
  const { phone } = input;

  const order = await prisma
    .$transaction(async (tx) => {
      const settings = await getSettings(tx);
      // The buyer's side comes from the account in the database, never from the form
      const account = input.customerId ? await tx.customer.findUniqueOrThrow({ where: { id: input.customerId }, include: { dealerProfile: true } }) : null;
      const buyer: BuyerRole = account?.role ?? "CUSTOMER";
      const dealer = buyer === "DEALER" ? account?.dealerProfile : null;
      if (!paymentMethodsFor(buyer, settings).includes(input.paymentMethod)) throw new CheckoutError("This payment method is not available.");

      const cart = await tx.cart.findUnique({ where: { token: input.cartToken }, include: cartInclude });
      const items = (cart?.items ?? []).filter((i) => i.variant.audience === variantAudienceFor(buyer));
      if (!cart || !items.length) throw new CheckoutError("Your cart is empty.");
      for (const { variant: v, quantity } of items) {
        if (!canBuy(v, buyer)) throw new CheckoutError(`${v.product.title} is no longer available. Please remove it from your cart.`);
        if (quantity < v.minOrderQty) throw new CheckoutError(`${v.product.title}: the minimum order is ${v.minOrderQty}.`);
        if (availableQty(v) < quantity) throw new CheckoutError(`Only ${availableQty(v)} of ${v.product.title} left in stock. Please update your cart.`);
      }

      const subtotal = items.reduce((s, i) => s + i.variant.price * i.quantity, 0);
      const shipping = shippingFee(subtotal, buyer, settings);
      const customerId = account?.id ?? (await resolveCustomer(tx, email, phone, input.address.name));
      const isCod = input.paymentMethod === "COD";
      const address = { ...input.address, line2: input.address.line2 || null, emirate: emirateName(input.address.emirateCode), countryCode: "AE", company: dealer?.storeName ?? null };

      const order = await tx.order.create({
        data: {
          orderNumber: await nextOrderNumber(tx, settings),
          orderPrefix: settings.orders.prefix || null,
          buyerType: buyer,
          dealerStoreName: dealer?.storeName ?? null,
          dealerTrn: dealer?.trn ?? null,
          customerId,
          email,
          phone,
          status: isCod ? "CONFIRMED" : "PENDING",
          paymentMethod: input.paymentMethod,
          subtotal,
          shippingFee: shipping,
          taxTotal: vatTotal(items.map((i) => ({ amount: i.variant.price * i.quantity, vatRate: Number(i.variant.product.vatRate) })), shipping, settings),
          total: subtotal + shipping,
          shippingMethod: settings.shipping.label,
          shippingAddress: address,
          customerNote: input.note || null,
          history: { create: { status: isCod ? "CONFIRMED" : "PENDING", note: isCod ? "Placed with Cash on Delivery" : "Waiting for bank transfer" } },
        },
      });

      for (const { variant: v, quantity } of items) {
        const line = await tx.orderItem.create({
          data: {
            orderId: order.id,
            variantId: v.id,
            name: v.product.title,
            variantTitle: v.title === "Default" ? null : v.title,
            sku: v.sku,
            quantity,
            unitPrice: v.price,
            compareAtPrice: v.compareAtPrice,
            vatRate: v.product.vatRate,
          },
        });
        if (v.comboItems.length) {
          await tx.orderItem.createMany({
            data: v.comboItems.map((c) => ({
              orderId: order.id,
              parentId: line.id,
              variantId: c.componentVariantId,
              name: c.componentVariant.product.title,
              variantTitle: c.componentVariant.title === "Default" ? null : c.componentVariant.title,
              sku: c.componentVariant.sku,
              quantity: c.quantity * quantity,
              unitPrice: 0,
              isFree: c.isFree,
              taxable: false,
            })),
          });
        }
      }
      await deductOrderStock(tx, order.id);
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      if (input.saveAddress && account) {
        const { line1, area, emirateCode, name } = input.address;
        if (!(await tx.address.findFirst({ where: { customerId, line1, area, emirateCode } }))) {
          const hasDefault = await tx.address.count({ where: { customerId, isDefault: true } });
          await tx.address.create({ data: { customerId, name, line1, line2: input.address.line2 || null, area, emirateCode, phone, isDefault: !hasDefault } });
        }
      }
      return order;
    })
    .catch((e) => {
      if (e instanceof StockError) throw new CheckoutError("Sorry, one of your items just sold out. Please check your cart.");
      throw e;
    });

  await sendOrderConfirmation(order.id);
  return order;
}
