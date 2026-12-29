import { prisma } from "@imerbela/db";
import { EMIRATES, emirateName } from "@imerbela/orders";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Flash } from "@/components/Flash";
import { MediaField } from "@/components/MediaField";
import { saveStoreAction } from "@/lib/actions/home";

export const metadata = { title: "Stores" };

export default async function StoresPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const stores = await prisma.store.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const form = (s?: (typeof stores)[number]) => (
    <form action={saveStoreAction} className="home-form">
      <input type="hidden" name="id" value={s?.id ?? 0} />
      <div className="row row--wrap">
        <label className="field"><span>Store name</span><input name="name" defaultValue={s?.name} required /></label>
        <label className="field"><span>Arabic name</span><input name="nameAr" dir="rtl" defaultValue={s?.nameAr ?? ""} /></label>
        <label className="field"><span>Phone</span><input name="phone" defaultValue={s?.phone ?? ""} /></label>
      </div>
      <div className="row row--wrap">
        <label className="field"><span>Shop and street</span><input name="address" defaultValue={s?.address ?? ""} /></label>
        <label className="field"><span>Area</span><input name="area" defaultValue={s?.area} required /></label>
        <label className="field"><span>Emirate</span><select name="emirateCode" defaultValue={s?.emirateCode ?? "DXB"}>{EMIRATES.map((e) => <option key={e.code} value={e.code}>{e.name}</option>)}</select></label>
      </div>
      <div className="row row--wrap">
        <label className="field"><span>Google Maps link (optional)</span><input name="mapUrl" type="url" defaultValue={s?.mapUrl ?? ""} placeholder="https://maps.app.goo.gl/…" /></label>
        <label className="field field--xs"><span>Order</span><input name="sortOrder" type="number" defaultValue={s?.sortOrder ?? stores.length + 1} /></label>
        <label className="check"><input type="checkbox" name="isVisible" defaultChecked={s?.isVisible ?? true} /> Show on the site</label>
      </div>
      <div className="media-row"><MediaField name="photo" kind="image" label="Photo (optional)" current={s?.image} /></div>
      <div className="row"><button className="btn btn--sm">{s ? "Save" : "Add store"}</button>{s && <ConfirmButton className="link" name="op" value="delete" message={`Delete ${s.name}?`}>Delete</ConfirmButton>}</div>
    </form>
  );
  return (
    <>
      <h1>Stores</h1>
      <p className="muted">Shops that carry Imerbela. They appear on the home page, in this order.</p>
      <Flash saved={sp.saved} error={sp.error} />
      <section className="panel">
        {!stores.length && <p>No stores yet. The section stays hidden on the site until you add one.</p>}
        {stores.map((s) => <details key={s.id} className="store-row"><summary><b>{s.name}</b> <span className="muted">{s.area}, {emirateName(s.emirateCode)}{s.isVisible ? "" : " · hidden"}</span></summary>{form(s)}</details>)}
      </section>
      <section className="panel"><h2>Add a store</h2>{form()}</section>
    </>
  );
}
