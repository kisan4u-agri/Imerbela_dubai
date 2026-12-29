import { redirect } from "next/navigation";
import { toFils } from "@imerbela/orders";

/** Small helpers for reading plain HTML forms in server actions. */
export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const optStr = (f: FormData, k: string) => str(f, k) || null;
export const int = (f: FormData, k: string, fallback = 0) => {
  const n = parseInt(str(f, k), 10);
  return Number.isFinite(n) ? n : fallback;
};
export const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
/** AED typed in the form -> fils. Empty -> null. */
export const money = (f: FormData, k: string) => (str(f, k) === "" ? null : toFils(str(f, k)));

/** Redirect back with a flash message in the query string (shown by <Flash />). */
export function back(path: string, msg: { saved?: string; error?: string }): never {
  const q = new URLSearchParams(msg as Record<string, string>).toString();
  redirect(`${path}${path.includes("?") ? "&" : "?"}${q}`);
}

export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
