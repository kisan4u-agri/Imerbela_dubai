/**
 * Walks the main flows against running dev servers: `pnpm dev`, then `pnpm test:e2e`.
 * Needs a freshly seeded database and demo logins (pnpm db:seed --reset, pnpm demo:logins). Creates test orders and a dealer.
 */
const { chromium } = require("playwright");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");

const WEB = "http://localhost:3000";
const ADMIN = "http://localhost:3001";
const logins = Object.fromEntries([...readFileSync(join(__dirname, "../demo-logins.txt"), "utf8").matchAll(/email:\s+(\S+)\s+password:\s+(\S+)/g)].map((m) => [m[1].split("@")[0], { email: m[1], password: m[2] }]));
const DEALER_WORDS = /case of|carton of|box of 12|box of 48|per piece|dealer price/i;
const step = (s) => console.log("ok  " + s);

async function signIn(page, who) {
  await page.goto(`${WEB}/account/login`);
  await page.getByRole("button", { name: "Password", exact: true }).click();
  await page.fill('[name="identifier"]', logins[who].email);
  await page.fill('[name="password"]', logins[who].password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(`${WEB}/account`);
}
async function checkout(page, method) {
  await page.goto(`${WEB}/checkout`);
  const set = async (n, v) => { if (!(await page.inputValue(`[name="${n}"]`))) await page.fill(`[name="${n}"]`, v); };
  await set("email", `guest${Date.now()}@imerbela.test`); await set("phone", `050 ${String(Date.now()).slice(-7)}`); await set("name", "Test Buyer"); await set("line1", "Building 1"); await set("area", "Al Barsha");
  await page.selectOption('[name="emirateCode"]', "DXB");
  await page.check(`[value="${method}"]`);
  await page.getByRole("button", { name: "Place order" }).click();
  await page.waitForURL(/\/order\/\d+/);
  return Number(page.url().match(/order\/(\d+)/)[1]);
}

(async () => {
  const browser = await chromium.launch();
  const ctx = async (o = {}) => { const p = await (await browser.newContext(o)).newPage(); p.setDefaultTimeout(20000); p.on("pageerror", (e) => { console.error("PAGE ERROR", p.url(), e.message); process.exitCode = 1; }); return p; };
  const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  try {
    const admin = await ctx();
    await admin.goto(`${ADMIN}/login`);
    await admin.fill('[name="email"]', logins.admin.email); await admin.fill('[name="password"]', logins.admin.password);
    await admin.getByRole("button", { name: "Sign in" }).click();
    await admin.waitForURL(`${ADMIN}/`);
    const stock = async (sku) => { await admin.goto(`${ADMIN}/inventory`); return Number(await admin.locator("tr", { has: admin.getByText(sku, { exact: true }) }).locator("td").nth(2).innerText()); };
    step("admin signs in");

    // Guest customer, on a phone
    const guest = await ctx(phone);
    for (const u of ["/", "/products", "/products/neem-shampoo", "/products/nabuz", "/dealer"]) {
      const html = await (await guest.goto(WEB + u)).text();
      if (u !== "/dealer") assert.ok(!DEALER_WORDS.test(html), `dealer data in the page source of ${u}`);
    }
    assert.equal((await guest.goto(`${WEB}/products/red-heat-20ml`)).status(), 404);
    step("customers never receive dealer packs or prices, dealer-only product is 404");

    const before = { nsh: await stock("NSH-300"), rh: await stock("RH60-1"), nbz: await stock("NBZ-1") };
    await guest.goto(`${WEB}/products/neem-shampoo`);
    await guest.locator(".buybar").getByRole("button", { name: /Increase/ }).click();
    await guest.locator(".buybar .btn").click();
    await guest.getByText("Added to your bag.").locator("visible=true").waitFor();
    await guest.goto(`${WEB}/products/red-heat-with-free-nabuz`);
    await guest.locator(".buybar .btn").click();
    await guest.getByText("Added to your bag.").locator("visible=true").waitFor();
    await guest.goto(`${WEB}/cart`);
    await guest.getByText("AED 177.00").first().waitFor(); // 2 x 59 + 39 + 20 delivery
    const id = await checkout(guest, "COD");
    await guest.getByRole("heading", { name: "Thank you for your order" }).waitFor();
    assert.deepEqual({ nsh: await stock("NSH-300"), rh: await stock("RH60-1"), nbz: await stock("NBZ-1") }, { nsh: before.nsh - 2, rh: before.rh - 1, nbz: before.nbz - 1 });
    step("guest orders on a phone, stock drops, combo takes its parts");
    assert.equal((await (await ctx()).goto(guest.url().replace(/key=.*/, "key=x"))).status(), 404);
    step("an order page can't be opened without its key");

    await admin.goto(`${ADMIN}/orders/${id}`);
    await admin.getByRole("button", { name: "Cancel order" }).click();
    await admin.getByText("Order marked cancelled").waitFor();
    assert.deepEqual({ nsh: await stock("NSH-300"), rh: await stock("RH60-1"), nbz: await stock("NBZ-1") }, before);
    step("cancelling puts the stock back");

    // New dealer: register, apply, get rejected, apply again, get approved
    const dealer = await ctx();
    const shop = `Test Pharmacy ${Date.now()}`;
    await dealer.goto(`${WEB}/account/register?next=/dealer/apply`);
    await dealer.fill('[name="email"]', `dealer${Date.now()}@imerbela.test`); await dealer.fill('[name="password"]', "local-test-only");
    await dealer.getByRole("button", { name: "Create account" }).click();
    await dealer.waitForURL(/dealer\/apply/);
    for (const [k, v] of Object.entries({ storeName: shop, contactName: "Test Owner", address: "Shop 4", city: "Deira", tradeLicenseNo: "CN-123", trn: "100123456700003" })) await dealer.fill(`[name="${k}"]`, v);
    await dealer.selectOption('[name="emirateCode"]', "DXB");
    const send = () => dealer.getByRole("button", { name: "Send application" }).click();
    await dealer.setInputFiles('[name="tradeLicenseDoc"]', { name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("<script>not a pdf</script>") });
    await send(); await dealer.getByText("Attach a PDF, JPG or PNG up to 5 MB.").waitFor();
    assert.equal(await dealer.inputValue('[name="storeName"]'), shop, "the form keeps its values after an error");
    await dealer.setInputFiles('[name="tradeLicenseDoc"]', { name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
    await send(); await dealer.waitForURL(/dealer\/status/);
    await dealer.goto(`${WEB}/dealer/order`); assert.match(dealer.url(), /dealer\/status/);
    step("dealer applies with a licence; fake file refused; no dealer prices while waiting");

    const decide = async (button, reason) => {
      await admin.goto(`${ADMIN}/dealers?status=`); await admin.getByRole("link", { name: shop }).click();
      await admin.waitForURL(/dealers\/\d+/);
      if (reason) await admin.fill('[name="reason"]', reason);
      await admin.getByRole("button", { name: button }).click(); await admin.locator(".flash--ok").waitFor();
    };
    await decide("Reject application", "Licence is not readable");
    const doc = admin.url().replace(/\/dealers\/(\d+).*/, "/dealer-docs/$1/licence");
    assert.equal((await admin.request.get(doc)).status(), 200); assert.equal((await dealer.request.get(doc)).status(), 404);
    step("only the admin can open the licence");
    await dealer.goto(`${WEB}/dealer/status`); await dealer.getByText("Licence is not readable").waitFor();
    await dealer.getByRole("link", { name: "Dealer application" }).click(); await dealer.waitForURL(/apply/); await send(); await dealer.waitForURL(/status/);
    await decide("Approve dealer");
    step("rejected with a reason, applied again, approved");

    const packs = await stock("NSH-300-D12");
    await dealer.goto(`${WEB}/dealer/order`);
    const src = await dealer.content(); assert.match(src, /Red Heat Pain Relief Oil 20 ml/); assert.ok(!/Hair Care Kit/.test(src), "customer-only product shown to a dealer");
    await dealer.locator('input[aria-label*="Shampoo, 300 ml, case of 12"]').fill("3");
    await dealer.getByText("3 packs, AED 1,296.00").waitFor();
    await dealer.getByRole("button", { name: "Add all to bag" }).click(); await dealer.waitForURL(/\/cart/);
    const dId = await checkout(dealer, "BANK_TRANSFER"); await dealer.getByRole("heading", { name: "Waiting for your transfer" }).waitFor();
    assert.equal(await stock("NSH-300-D12"), packs - 3);
    await admin.goto(`${ADMIN}/orders/${dId}`); await admin.getByRole("button", { name: "Transfer received, confirm order" }).click(); await admin.getByText("Order marked confirmed").waitFor();
    assert.match(await admin.locator("h1").innerText(), /Paid/i);
    await admin.getByRole("button", { name: "Generate invoice" }).click(); await admin.locator(".flash--ok", { hasText: "nvoice" }).waitFor(); // the flash of the step before is still on the page
    await admin.goto(`${ADMIN}/invoice/${dId}`); const inv = await admin.innerText("main");
    assert.ok(inv.includes("100123456700003") && inv.includes("AED 61.71") && inv.includes(shop)); // 1296 * 5 / 105
    step("dealer orders from the sheet by bank transfer, admin confirms, VAT invoice is right");

    await decide("Suspend dealer", "Test");
    await dealer.goto(`${WEB}/dealer/order`); assert.match(dealer.url(), /status/);
    assert.ok(!DEALER_WORDS.test(await (await dealer.goto(`${WEB}/products/neem-shampoo`)).text()));
    step("a suspended dealer loses dealer prices at once");

    // Home page: video, wishlist, texts and stores managed in the admin
    const h = await ctx();
    await h.goto(WEB); await h.waitForFunction(() => { const v = document.querySelector(".hero video"); return v && v.currentTime > 0.3 && !v.paused && v.muted; });
    await h.locator(".apothecary .wish").first().click(); await h.locator('.apothecary .wish[aria-pressed="true"]').first().waitFor(); await h.locator(".iconlink b").waitFor();
    await h.goto(`${WEB}/wishlist`); assert.equal(await h.locator(".card").count(), 1);
    const headline = async (text) => { await admin.goto(`${ADMIN}/settings/home`); const old = await admin.inputValue('[name="hero-title"]'); await admin.fill('[name="hero-title"]', text); await admin.getByRole("button", { name: "Save home page" }).click(); await admin.getByText("Home page saved.").waitFor(); return old; };
    const old = await headline("A test headline");
    try { await h.goto(WEB); await h.getByRole("heading", { name: "A test headline" }).waitFor(); await h.locator(".hero video[src]").waitFor({ state: "attached" }); } finally { await headline(old); }
    const store = `Test Store ${Date.now()}`;
    await admin.goto(`${ADMIN}/stores`); const add = admin.locator("section", { has: admin.getByRole("heading", { name: "Add a store" }) });
    await add.locator('[name="name"]').fill(store); await add.locator('[name="area"]').fill("Deira"); await add.getByRole("button", { name: "Add store" }).click(); await admin.getByText("Store added.").waitFor();
    await h.goto(WEB); await h.getByRole("heading", { name: store }).waitFor();
    admin.once("dialog", (d) => d.accept()); await admin.getByText(store).click(); await admin.locator("details[open]").getByRole("button", { name: "Delete" }).click(); await admin.getByText("Store deleted.").waitFor();
    step("video plays, wishlist, headline and stores change from the admin");

    // Back button and account
    const back = (p) => p.getByRole("button", { name: "Back", exact: true }).click();
    const k = await ctx();
    await k.goto(WEB); assert.equal(await k.getByRole("button", { name: "Back", exact: true }).count(), 0);
    await k.goto(`${WEB}/products`); await k.locator(".card__link").first().click(); await k.waitForURL(/products\/./); await back(k); await k.waitForURL(`${WEB}/products`);
    const direct = await ctx(); await direct.goto(`${WEB}/products/neem-shampoo`); await back(direct); await direct.waitForURL(`${WEB}/products`);
    await k.getByRole("link", { name: "Account", exact: true }).click(); await k.getByRole("heading", { name: "Browsing as guest" }).waitFor(); await k.locator("main").getByRole("link", { name: "Sign in" }).click();
    await k.getByRole("button", { name: "Password", exact: true }).click(); await k.fill('[name="identifier"]', logins.customer.email); await k.fill('[name="password"]', logins.customer.password); await k.getByRole("button", { name: "Sign in", exact: true }).click();
    await k.locator(".hello__stats").waitFor(); await back(k); await k.waitForURL(/account$|products$/); assert.ok(!k.url().includes("login"), "back never returns to the sign-in page");
    const main = k.locator("main"); const area = `Area ${Date.now()}`;
    await k.goto(`${WEB}/account/addresses`); await main.getByRole("button", { name: "Add address" }).click();
    for (const [n, v] of Object.entries({ name: "Test Buyer", phone: "050 123 4567", line1: "Tower 2", area })) await k.fill(`main [name="${n}"]`, v);
    await k.selectOption('main [name="emirateCode"]', "SHJ"); await main.getByRole("button", { name: "Save" }).click();
    const box = k.locator("article", { hasText: area }); await box.waitFor();
    const other = await ctx(); await signIn(other, "dealer"); await other.goto(`${WEB}/account/addresses`); assert.ok(!(await other.content()).includes(area));
    await box.getByRole("button", { name: "Delete", exact: true }).click(); await box.getByRole("button", { name: "Delete address" }).click(); await box.waitFor({ state: "detached" });
    for (const u of ["/account/orders", "/account/profile", "/wishlist"]) assert.equal((await k.goto(WEB + u)).status(), 200, u);
    step("back button, guest account page, addresses, orders and profile");

    // Seeded logins, Arabic
    const c = await ctx(phone); await signIn(c, "customer"); assert.ok(!(await c.content()).includes("order sheet"));
    const d = await ctx(phone); await signIn(d, "dealer"); await d.goto(`${WEB}/products/neem-shampoo`); await d.getByText("Dealer price").locator("visible=true").waitFor();
    await c.goto(WEB); await c.getByRole("button", { name: "Menu", exact: true }).click(); await c.getByRole("button", { name: "العربية" }).locator("visible=true").click(); await c.locator('html[dir="rtl"]').waitFor();
    step("customer and dealer logins, Arabic runs right to left");
    for (const p of ["/", "/orders", "/products", "/products/2", "/products/new", "/inventory", "/customers", "/dealers", "/messages", "/settings", "/settings/pages", "/settings/categories", "/settings/home", "/stores"]) assert.equal((await admin.goto(ADMIN + p)).status(), 200, p);
    step("every admin page opens");
  } catch (e) {
    console.error(e); process.exitCode = 1;
  }
  await browser.close();
})();
