"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@imerbela/db";
import { getHome, isEmirate, saveHome } from "@imerbela/orders";
import { requireAdmin } from "../session";
import { back, bool, int, optStr, str } from "../form";
import { checkUpload } from "../upload";

const HOME = "/settings/home";
/** Links may stay on the site or go to another https page, nothing else. */
const goodLink = (s: string) => /^\/(?!\/)/.test(s) || /^https:\/\//.test(s);

export async function saveHomeAction(form: FormData) {
  await requireAdmin();
  const home = await getHome();
  const writes: (() => Promise<void>)[] = [];
  const media = (field: string, kind: "image" | "video", current: string) => {
    const up = checkUpload(form, field, kind, "home");
    if (typeof up === "string") back(HOME, { error: `${up} Nothing was saved.` });
    if (!up) return bool(form, `${field}-remove`) ? "" : current;
    writes.push(up.write);
    return up.url;
  };
  const link = (field: string) => {
    const v = str(form, field) || "/products";
    if (!goodLink(v)) back(HOME, { error: `"${v}" is not a link. Use a page such as /products, or a full https:// address. Nothing was saved.` });
    return v;
  };
  const texts = <K extends string>(prefix: string, keys: readonly K[]) => Object.fromEntries(keys.map((k) => [k, str(form, `${prefix}-${k}`)])) as Record<K, string>;

  const next = {
    hero: {
      video: media("video", "video", home.hero.video), videoMobile: media("videoMobile", "video", home.hero.videoMobile),
      poster: media("poster", "image", home.hero.poster), posterMobile: media("posterMobile", "image", home.hero.posterMobile),
      ...texts("hero", ["eyebrow", "eyebrowAr", "title", "titleAr", "text", "textAr", "button", "buttonAr"] as const),
      href: link("hero-href"),
    },
    cards: home.cards.map((c, i) => ({ image: media(`card${i}`, "image", c.image), ...texts(`card${i}`, ["title", "titleAr"] as const), href: link(`card${i}-href`) })),
    about: { image: media("aboutImage", "image", home.about.image), ...texts("about", ["title", "titleAr", "text", "textAr", "goalTitle", "goalTitleAr", "goal", "goalAr"] as const) },
  };
  for (const write of writes) await write();
  await saveHome(next);
  revalidatePath("/", "layout");
  back(HOME, { saved: "Home page saved." });
}

export async function saveStoreAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  if (str(form, "op") === "delete") {
    await prisma.store.deleteMany({ where: { id } });
    revalidatePath("/", "layout");
    back("/stores", { saved: "Store deleted." });
  }
  const name = str(form, "name");
  const area = str(form, "area");
  const emirateCode = str(form, "emirateCode");
  const mapUrl = optStr(form, "mapUrl");
  if (!name || !area || !isEmirate(emirateCode)) back("/stores", { error: "A store needs a name, an area and an emirate." });
  if (mapUrl && !/^https:\/\//.test(mapUrl)) back("/stores", { error: "The map link has to start with https://" });
  const photo = checkUpload(form, "photo", "image", "store");
  if (typeof photo === "string") back("/stores", { error: photo });
  await photo?.write();
  const data = {
    name, area, emirateCode, mapUrl, nameAr: optStr(form, "nameAr"), address: optStr(form, "address"), phone: optStr(form, "phone"),
    sortOrder: int(form, "sortOrder"), isVisible: bool(form, "isVisible"), ...(photo ? { image: photo.url } : bool(form, "photo-remove") ? { image: null } : {}),
  };
  if (id) await prisma.store.update({ where: { id }, data });
  else await prisma.store.create({ data });
  revalidatePath("/", "layout");
  back("/stores", { saved: id ? "Store saved." : "Store added." });
}
