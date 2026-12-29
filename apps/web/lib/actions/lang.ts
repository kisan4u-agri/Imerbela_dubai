"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { LANG_COOKIE } from "../i18n";

export async function setLangAction(form: FormData) {
  (await cookies()).set(LANG_COOKIE, form.get("lang") === "ar" ? "ar" : "en", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}
