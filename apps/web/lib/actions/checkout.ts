"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { normalizeEmail, normalizePhone } from "@imerbela/auth";
import { CheckoutError, isEmirate, orderKey, placeOrder } from "@imerbela/orders";
import { getCartToken } from "../cart";
import { getCustomer } from "../session";

export type CheckoutState = { error: string } | null;

export async function placeOrderAction(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const customer = await getCustomer();
  const token = await getCartToken();
  if (!token) return { error: "Your bag is empty." };
  const get = (k: string) => String(form.get(k) ?? "").trim().slice(0, 500);
  const email = normalizeEmail(get("email"));
  const phone = normalizePhone(get("phone"));
  if (!email) return { error: "Enter a valid email address." };
  if (!phone) return { error: "Enter a valid UAE mobile number, like 050 123 4567." };
  if (!get("name") || !get("line1") || !get("area")) return { error: "Please fill in your name and full address." };
  if (!isEmirate(get("emirateCode"))) return { error: "Choose your emirate." };

  let url: string;
  try {
    const order = await placeOrder({
      cartToken: token,
      customerId: customer?.id,
      email,
      phone,
      paymentMethod: get("paymentMethod") === "BANK_TRANSFER" ? "BANK_TRANSFER" : "COD",
      note: get("note") || null,
      saveAddress: !!customer && form.get("saveAddress") === "on",
      address: { name: get("name"), line1: get("line1"), line2: get("line2") || null, area: get("area"), emirateCode: get("emirateCode"), phone },
    });
    url = `/order/${order.id}?key=${orderKey(order.id)}`;
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Please try again." };
  }
  revalidatePath("/", "layout");
  redirect(url, RedirectType.replace);
}
