import { notFound } from "next/navigation";
import { getContentPage } from "@imerbela/orders";
import { getI18n } from "@/lib/i18n";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await getContentPage((await params).slug))?.title };
}

/** About and policy pages, written in the admin under Settings. */
export default async function ContentPage({ params }: Props) {
  const page = await getContentPage((await params).slug);
  if (!page) notFound();
  const { t } = await getI18n();
  return (
    <div className="wrap wrap--narrow section">
      <h1>{t(page.title)}</h1>
      {page.html ? <div className="rte" dangerouslySetInnerHTML={{ __html: page.html }} /> : <p className="muted">{t("This page is being written.")}</p>}
    </div>
  );
}
