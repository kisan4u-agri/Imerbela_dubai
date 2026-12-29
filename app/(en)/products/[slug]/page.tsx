import { ProductPage } from "@/components/pages";
import { PRODUCTS } from "@/content/products";
import { productMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));
export const generateMetadata = async ({ params }: Props) => productMeta("en", (await params).slug);

export default async function Page({ params }: Props) {
  return <ProductPage slug={(await params).slug} />;
}
