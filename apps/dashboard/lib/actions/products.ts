"use server";

import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma, prisma, type ProductAudience, type ProductKind, type ProductStatus } from "@imerbela/db";
import { changeStock, mediaDir } from "@imerbela/orders";
import { requireAdmin } from "../session";
import { back, bool, int, money, optStr, slugify, str } from "../form";

const path = (id: number) => `/products/${id}`;
const AUDIENCES: ProductAudience[] = ["BOTH", "CUSTOMER_ONLY", "DEALER_ONLY"];
const audienceOf = (form: FormData) => AUDIENCES.find((a) => a === str(form, "audience")) ?? "BOTH";

async function uniqueSlug(base: string, exceptId?: number) {
  let slug = slugify(base) || "product";
  for (let n = 2; await prisma.product.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) } }); n++) slug = `${slugify(base)}-${n}`;
  return slug;
}

export async function createProductAction(form: FormData) {
  await requireAdmin();
  const title = str(form, "title");
  if (!title) back("/products/new", { error: "Give the product a title." });
  const kind = (str(form, "kind") === "COMBO" ? "COMBO" : "SIMPLE") as ProductKind;
  const price = money(form, "price") ?? 0;
  const product = await prisma.product.create({
    data: {
      title,
      slug: await uniqueSlug(title),
      kind,
      audience: audienceOf(form),
      status: "DRAFT",
      categories: form.getAll("categoryIds").length ? { create: form.getAll("categoryIds").map((c) => ({ categoryId: Number(c) })) } : undefined,
      variants: {
        create: {
          title: "Default",
          audience: audienceOf(form) === "DEALER_ONLY" ? "DEALER" : "CUSTOMER",
          sku: str(form, "sku") || `IMB-${randomBytes(3).toString("hex").toUpperCase()}`,
          price,
          trackInventory: kind === "SIMPLE",
        },
      },
    },
  });
  redirect(`${path(product.id)}?saved=${encodeURIComponent("Product created as a draft. Add images and details, then set it Active.")}`);
}

export async function updateProductAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  const product = await prisma.product.findUniqueOrThrow({ where: { id } });
  const title = str(form, "title");
  if (!title) back(path(id), { error: "Title can't be empty." });
  const slug = str(form, "slug") ? await uniqueSlug(str(form, "slug"), id) : product.slug;
  const categoryIds = form.getAll("categoryIds").map(Number);

  await prisma.$transaction([
    prisma.product.update({
      where: { id },
      data: {
        title,
        slug,
        status: str(form, "status") as ProductStatus,
        kind: str(form, "kind") as ProductKind,
        titleAr: optStr(form, "titleAr"),
        tagline: optStr(form, "tagline"),
        taglineAr: optStr(form, "taglineAr"),
        audience: audienceOf(form),
        sortOrder: int(form, "sortOrder"),
        descriptionHtml: str(form, "descriptionHtml"),
        descriptionHtmlAr: optStr(form, "descriptionHtmlAr"),
        optionNames: str(form, "optionName") ? [str(form, "optionName")] : [],
        tags: str(form, "tags").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
        vatRate: new Prisma.Decimal(str(form, "vatRate") || "5"),
        hsnCode: optStr(form, "hsnCode"),
        seoTitle: optStr(form, "seoTitle"),
        seoDescription: optStr(form, "seoDescription"),
      },
    }),
    prisma.productCategory.deleteMany({ where: { productId: id, categoryId: { notIn: categoryIds } } }),
    ...categoryIds.map((categoryId) =>
      prisma.productCategory.upsert({ where: { productId_categoryId: { productId: id, categoryId } }, update: {}, create: { productId: id, categoryId } }),
    ),
  ]);
  revalidatePath("/", "layout");
  back(path(id), { saved: "Product saved." });
}

export async function deleteProductAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  const usedInCombos = await prisma.comboComponent.count({ where: { componentVariant: { productId: id } } });
  if (usedInCombos) back(path(id), { error: "This product is part of a combo. Remove it from the combo first, or archive it instead." });
  const sold = await prisma.orderItem.count({ where: { variant: { productId: id } } });
  if (sold) {
    await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
    back(path(id), { saved: "This product has past orders, so it was archived (hidden from the shop) instead of deleted." });
  }
  await prisma.product.delete({ where: { id } });
  redirect(`/products?saved=${encodeURIComponent("Product deleted.")}`);
}

// ── Variants ──

export async function saveVariantAction(form: FormData) {
  const admin = await requireAdmin();
  const productId = int(form, "productId");
  const variantId = int(form, "variantId");
  const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  const title = str(form, "title") || "Default";
  const sku = str(form, "sku");
  const price = money(form, "price");
  if (!sku || price == null) back(path(productId), { error: "Each variant needs a SKU and a price." });
  const clash = await prisma.productVariant.findFirst({ where: { sku, id: { not: variantId || undefined } } });
  if (clash) back(path(productId), { error: `SKU "${sku}" is already used by another variant.` });
  const imageId = int(form, "imageId") || null;
  const data = {
    title,
    audience: str(form, "audience") === "DEALER" ? ("DEALER" as const) : ("CUSTOMER" as const),
    unitsPerPack: Math.max(1, int(form, "unitsPerPack", 1)),
    minOrderQty: Math.max(1, int(form, "minOrderQty", 1)),
    sku,
    options: title === "Default" ? [] : [title],
    price,
    compareAtPrice: money(form, "compareAtPrice"),
    costPrice: money(form, "costPrice"),
    weightGrams: int(form, "weightGrams") || null,
    trackInventory: product.kind === "SIMPLE" && bool(form, "trackInventory"),
    allowBackorder: bool(form, "allowBackorder"),
    isSellable: bool(form, "isSellable"),
    position: int(form, "position", 1),
    imageId,
  };
  if (variantId) {
    await prisma.productVariant.update({ where: { id: variantId }, data });
    if (product.kind === "SIMPLE" && str(form, "stockQty") !== str(form, "stockWas")) await changeStock(variantId, { set: int(form, "stockQty") }, { adminId: admin.id, note: "Edited on product page" });
  } else {
    const v = await prisma.productVariant.create({ data: { ...data, productId } });
    if (product.kind === "SIMPLE" && int(form, "stockQty")) await changeStock(v.id, { set: int(form, "stockQty") }, { adminId: admin.id, note: "Opening stock" });
  }
  revalidatePath("/", "layout");
  back(path(productId), { saved: variantId ? "Variant saved." : "Variant added." });
}

export async function deleteVariantAction(form: FormData) {
  await requireAdmin();
  const productId = int(form, "productId");
  const variantId = int(form, "variantId");
  if ((await prisma.productVariant.count({ where: { productId } })) <= 1) back(path(productId), { error: "A product needs at least one variant." });
  if (await prisma.comboComponent.count({ where: { componentVariantId: variantId } })) back(path(productId), { error: "This variant is part of a combo. Remove it from the combo first." });
  if (await prisma.orderItem.count({ where: { variantId } })) {
    await prisma.productVariant.update({ where: { id: variantId }, data: { isSellable: false } });
    back(path(productId), { saved: "This pack has past orders, so it was hidden from the shop instead of deleted." });
  }
  await prisma.productVariant.delete({ where: { id: variantId } });
  back(path(productId), { saved: "Variant deleted." });
}

// ── Combo contents ──

export async function addComboComponentAction(form: FormData) {
  await requireAdmin();
  const productId = int(form, "productId");
  const comboVariantId = int(form, "comboVariantId");
  const componentVariantId = int(form, "componentVariantId");
  const component = await prisma.productVariant.findUnique({ where: { id: componentVariantId }, include: { product: true, comboItems: true } });
  if (!component) back(path(productId), { error: "Pick a product to add." });
  if (component.comboItems.length || component.id === comboVariantId) back(path(productId), { error: "A combo can't contain another combo." });
  const position = (await prisma.comboComponent.count({ where: { comboVariantId } })) + 1;
  await prisma.comboComponent.upsert({
    where: { comboVariantId_componentVariantId: { comboVariantId, componentVariantId } },
    update: { quantity: Math.max(1, int(form, "quantity", 1)), isFree: bool(form, "isFree") },
    create: { comboVariantId, componentVariantId, quantity: Math.max(1, int(form, "quantity", 1)), isFree: bool(form, "isFree"), position },
  });
  // A combo's stock always comes from its parts
  await prisma.productVariant.update({ where: { id: comboVariantId }, data: { trackInventory: false } });
  revalidatePath("/", "layout");
  back(path(productId), { saved: `${component.product.title} added to the combo.` });
}

export async function updateComboComponentAction(form: FormData) {
  await requireAdmin();
  const productId = int(form, "productId");
  const id = int(form, "componentId");
  if (form.get("remove")) await prisma.comboComponent.delete({ where: { id } });
  else await prisma.comboComponent.update({ where: { id }, data: { quantity: Math.max(1, int(form, "quantity", 1)), isFree: bool(form, "isFree") } });
  revalidatePath("/", "layout");
  back(path(productId), { saved: "Combo updated." });
}

// ── Images ──

const IMAGE_TYPES = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

export async function uploadImagesAction(form: FormData) {
  await requireAdmin();
  const productId = int(form, "productId");
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) back(path(productId), { error: "Choose one or more images to upload." });
  const dir = join(mediaDir(), "uploads");
  await mkdir(dir, { recursive: true });
  let position = (await prisma.productImage.aggregate({ where: { productId }, _max: { position: true } }))._max.position ?? 0;
  for (const file of files) {
    const ext = extname(file.name).toLowerCase();
    if (!IMAGE_TYPES.has(ext)) back(path(productId), { error: `${file.name} is not a supported image (jpg, png, webp, gif, avif).` });
    if (file.size > 8 * 1024 * 1024) back(path(productId), { error: `${file.name} is over 8 MB.` });
    const name = `${productId}-${randomBytes(6).toString("hex")}${ext}`;
    await writeFile(join(dir, name), Buffer.from(await file.arrayBuffer()));
    await prisma.productImage.create({ data: { productId, url: `/media/uploads/${name}`, alt: "", position: ++position } });
  }
  revalidatePath("/", "layout");
  back(path(productId), { saved: `${files.length} image${files.length > 1 ? "s" : ""} uploaded.` });
}

export async function imageAction(form: FormData) {
  await requireAdmin();
  const productId = int(form, "productId");
  const id = int(form, "imageId");
  const op = str(form, "op");
  const images = await prisma.productImage.findMany({ where: { productId }, orderBy: { position: "asc" } });
  const idx = images.findIndex((i) => i.id === id);
  if (idx < 0) back(path(productId), { error: "Image not found." });

  if (op === "delete") {
    await prisma.productImage.delete({ where: { id } });
    if (images[idx].url.startsWith("/media/uploads/")) await unlink(join(mediaDir(), images[idx].url.slice("/media/".length))).catch(() => {});
  } else if (op === "alt") {
    await prisma.productImage.update({ where: { id }, data: { alt: str(form, "alt") } });
  } else {
    const swap = op === "up" ? idx - 1 : op === "first" ? 0 : idx + 1;
    if (swap >= 0 && swap < images.length) {
      const order = [...images];
      const [moved] = order.splice(idx, 1);
      order.splice(swap, 0, moved);
      await prisma.$transaction(order.map((img, n) => prisma.productImage.update({ where: { id: img.id }, data: { position: n + 1 } })));
    }
  }
  revalidatePath("/", "layout");
  back(path(productId), { saved: "Images updated." });
}
