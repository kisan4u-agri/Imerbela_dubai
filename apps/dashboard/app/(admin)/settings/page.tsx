import { prisma } from "@imerbela/db";
import { formatInvoiceNumber, getSettings, toAed } from "@imerbela/orders";
import { Flash } from "@/components/Flash";
import { SettingsTabs } from "@/components/SettingsTabs";
import { day } from "@/lib/date";
import { addAdminAction, saveStoreSettingsAction, toggleAdminAction } from "@/lib/actions/settings";
import { getAdmin } from "@/lib/session";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const [s, admins, me] = await Promise.all([getSettings(), prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } }), getAdmin()]);
  const smtp = !!process.env.SMTP_HOST;

  return (
    <>
      <h1>Settings</h1>
      <SettingsTabs active="store" />
      <Flash saved={sp.saved} error={sp.error} />
      <form action={saveStoreSettingsAction} className="two-col">
        <div>
          <section className="panel stack">
            <h2>Delivery</h2>
            <div className="row">
              <label className="field"><span>Customer delivery fee (AED)</span><input name="shippingFee" type="number" step="0.01" min="0" defaultValue={toAed(s.shipping.fee)} /></label>
              <label className="field"><span>Customers: free from (AED)</span><input name="freeAbove" type="number" step="0.01" min="0" defaultValue={toAed(s.shipping.freeAbove)} /></label>
            </div>
            <div className="row">
              <label className="field"><span>Dealer delivery fee (AED)</span><input name="dealerFee" type="number" step="0.01" min="0" defaultValue={toAed(s.shipping.dealerFee)} /></label>
              <label className="field"><span>Dealers: free from (AED)</span><input name="dealerFreeAbove" type="number" step="0.01" min="0" defaultValue={toAed(s.shipping.dealerFreeAbove)} /></label>
            </div>
            <label className="field"><span>Delivery method name</span><input name="shippingLabel" defaultValue={s.shipping.label} /></label>
          </section>
          <section className="panel stack">
            <h2>VAT</h2>
            <p className="muted small">All prices include {s.vat.rate}% VAT. Your TRN is printed on every tax invoice.</p>
            <label className="field"><span>Your TRN (15 digits)</span><input name="trn" inputMode="numeric" defaultValue={s.vat.trn ?? ""} /></label>
          </section>
          <section className="panel stack">
            <h2>Payments</h2>
            <label className="check"><input type="checkbox" name="cod" defaultChecked={s.payments.cod} /> Cash on Delivery for customers</label>
            <label className="check"><input type="checkbox" name="dealerCod" defaultChecked={s.payments.dealerCod} /> Cash on Delivery for dealers</label>
            <label className="check"><input type="checkbox" name="bankTransfer" defaultChecked={s.payments.bankTransfer} /> Bank transfer for dealers</label>
            <label className="field"><span>Bank details shown to dealers after they order</span><textarea name="bankDetails" rows={4} defaultValue={s.payments.bankDetails} /></label>
            <p className="muted small">Card payment is not connected yet.</p>
          </section>
        </div>
        <div>
          <section className="panel stack">
            <h2>Orders</h2>
            <div className="row">
              <label className="field"><span>Order number suffix</span><input name="orderPrefix" defaultValue={s.orders.prefix} /></label>
              <label className="field"><span>Next order number</span><input name="nextNumber" type="number" min="1" defaultValue={s.orders.nextNumber} /></label>
            </div>
            <p className="muted small">Next order shows as #{s.orders.nextNumber}{s.orders.prefix}.</p>
          </section>
          <section className="panel stack">
            <h2>Tax invoice</h2>
            <p className="muted small">Printed in the "Sold by" block of every invoice, with the TRN above.</p>
            <label className="field"><span>Registered business name</span><input name="invoiceLegalName" defaultValue={s.invoice.legalName} /></label>
            <label className="field"><span>Registered address</span><textarea name="invoiceAddress" rows={3} defaultValue={s.invoice.address} /></label>
            <div className="row">
              <label className="field"><span>Invoice number prefix</span><input name="invoicePrefix" defaultValue={s.invoice.prefix} /></label>
              <label className="field"><span>Next invoice number</span><input name="invoiceNextNumber" type="number" min="1" defaultValue={s.invoice.nextNumber} /></label>
            </div>
            <p className="muted small">Next invoice: {formatInvoiceNumber(s.invoice.prefix, s.invoice.nextNumber)}</p>
            <label className="field"><span>Invoice footer note (optional)</span><textarea name="invoiceFooter" rows={2} defaultValue={s.invoice.footer} /></label>
          </section>
          <section className="panel stack">
            <h2>Store contact (Contact page)</h2>
            <label className="field"><span>Store name</span><input name="storeName" defaultValue={s.store.name} /></label>
            <label className="field"><span>Support email</span><input name="storeEmail" defaultValue={s.store.email} /></label>
            <label className="field"><span>Support phone</span><input name="storePhone" defaultValue={s.store.phone} /></label>
            <label className="field"><span>Address (shown on the Contact page)</span><textarea name="storeAddress" rows={3} defaultValue={s.store.address} /></label>
          </section>
          <section className="panel">
            <h2>Connections</h2>
            <p className="small">Email (SMTP): {smtp ? <b className="green">connected</b> : <span className="red">not set: emails are printed in the terminal</span>}</p>
            <p className="small">SMS for phone codes: {process.env.SMS_PROVIDER && process.env.SMS_PROVIDER !== "console" ? process.env.SMS_PROVIDER : <span className="red">console (codes printed in the terminal)</span>}</p>
          </section>
          <button className="btn btn--block">Save settings</button>
        </div>
      </form>

      <section className="panel">
        <h2>Admin logins</h2>
        <table className="table">
          <tbody>
            {admins.map((a) => (
              <tr key={a.id}>
                <td>{a.name}<div className="muted small">{a.email}</div></td>
                <td>{a.role.toLowerCase()}</td>
                <td className="small muted">{a.lastLoginAt ? `last in ${day(a.lastLoginAt)}` : "never signed in"}</td>
                <td>{me?.role === "OWNER" && a.id !== me.id && (
                  <form action={toggleAdminAction}><input type="hidden" name="id" value={a.id} /><button className="link">{a.isActive ? "Disable" : "Enable"}</button></form>
                )}{!a.isActive && <span className="pill pill--red">disabled</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {me?.role === "OWNER" && (
          <form action={addAdminAction} className="row row--wrap">
            <label className="field"><span>Name</span><input name="name" /></label>
            <label className="field"><span>Email</span><input name="email" type="email" required /></label>
            <label className="field"><span>Password</span><input name="password" type="password" minLength={8} required /></label>
            <button className="btn btn--sm">Add staff login</button>
          </form>
        )}
      </section>
    </>
  );
}
