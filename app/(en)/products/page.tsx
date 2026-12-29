import { Suspense } from "react";
import { ProductGrid, ProductList } from "@/components/ProductList";
import { makeMeta } from "@/lib/meta";

export const metadata = makeMeta("en", "All products");

export default () => <Suspense fallback={<ProductGrid />}><ProductList /></Suspense>;
