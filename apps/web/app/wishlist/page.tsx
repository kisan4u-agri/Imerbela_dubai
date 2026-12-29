import Link from "next/link";
import { AccountShell } from "@/components/AccountShell";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n";
import { getBuyer } from "@/lib/session";
import { getWishlist } from "@/lib/wishlist";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Wishlist") };
}

export default async function WishlistPage() {
  const [{ t }, buyer, ids] = await Promise.all([getI18n(), getBuyer(), getWishlist()]);
  const all = await listProducts(buyer);
  const products = ids.flatMap((id) => all.find((p) => p.id === id) ?? []);
  return (
    <AccountShell active="wishlist">
      <h1>{t("Wishlist")}</h1>
      {products.length ? <div className="grid grid--3">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <div className="empty"><p>{t("Nothing saved yet. Tap the heart on a product to keep it here.")}</p><Link href="/products" className="btn btn--gold">{t("Continue shopping")}</Link></div>}
    </AccountShell>
  );
}
