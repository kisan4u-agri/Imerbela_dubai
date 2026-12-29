/** Checks the built site in out/. Run `pnpm build` first. Needs Playwright. */
const { chromium } = require("playwright");
const { createServer } = require("node:http");
const { readFileSync, existsSync, statSync, readdirSync } = require("node:fs");
const { join, extname } = require("node:path");
const assert = require("node:assert/strict");

const OUT = join(__dirname, "../out");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".woff2": "font/woff2", ".txt": "text/plain", ".png": "image/png" };
const server = createServer((req, res) => {
  let f = join(OUT, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  const ok = existsSync(f);
  res.writeHead(ok ? 200 : 404, { "Content-Type": TYPES[extname(ok ? f : ".html")] ?? "application/octet-stream" });
  res.end(readFileSync(ok ? f : join(OUT, "404.html")));
});
const step = (s) => console.log("ok  " + s);

server.listen(0, async () => {
  const W = `http://localhost:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const slugs = readdirSync(join(OUT, "products"), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_")).map((d) => d.name);
    assert.ok(slugs.length >= 7);
    const pages = ["/", "/products/", "/about/", "/contact/", "/privacy/", ...slugs.map((s) => `/products/${s}/`)];
    for (const [name, o] of [["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ["desktop", { viewport: { width: 1360, height: 850 } }]]) {
      const ctx = await browser.newContext(o);
      const p = await ctx.newPage();
      const bad = [];
      p.on("pageerror", (e) => bad.push(e.message)); p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
      p.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
      p.on("request", (r) => { if (!r.url().startsWith(W) && !/^(data|blob):/.test(r.url())) bad.push(`outside request ${r.url()}`); });
      for (const pre of ["", "/ar"]) for (const u of pages) {
        await p.goto(W + pre + u);
        assert.equal(await p.getAttribute("html", "dir"), pre ? "rtl" : "ltr");
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} ${pre + u} scrolls sideways`);
        assert.equal(await p.locator(".backbar button").count(), u === "/" ? 0 : 1);
        if (u.length > 10 && u.startsWith("/products/")) assert.equal(await p.locator(".shop:visible").count(), 2, `${u} shows both shop buttons`);
        for (const a of await p.locator("a.shop").all()) assert.match(await a.getAttribute("href"), /^https:\/\//);
        for (const href of await p.$$eval("a[href^='/']", (l) => l.map((a) => a.pathname))) assert.ok(existsSync(join(OUT, href, "index.html")), `dead link ${href} on ${pre + u}`);
      }
      assert.deepEqual(bad, []); assert.deepEqual(await ctx.cookies(), []);
      step(`${name}: every page in both languages, no errors, dead links, cookies or outside requests`);
    }
    const p = await browser.newPage();
    await p.goto(W); await p.waitForFunction(() => { const v = document.querySelector(".hero video"); return v.readyState > 1 && v.muted && v.loop; }); step("video loads, muted and looping");
    await p.getByRole("button", { name: "Search", exact: true }).first().click(); await p.fill('[name="q"]', "shampoo"); await p.keyboard.press("Enter");
    await p.getByRole("heading", { name: "Results for" }).waitFor(); assert.ok((await p.locator(".card").count()) < slugs.length); step("search");
    await p.goto(`${W}/products/?category=pain-relief`); await p.getByRole("heading", { name: "Pain Relief", exact: true }).waitFor(); const n = await p.locator(".card").count(); assert.ok(n && n < slugs.length); step("category filter");
    await p.locator(".card a").first().click(); await p.waitForURL(/products\/red/); await p.getByRole("button", { name: "Back" }).click(); await p.waitForURL(/category=pain-relief/); step("back button");
    await p.goto(`${W}/products/neem-shampoo/`); await p.locator('.lang:visible').first().click(); await p.waitForURL(/\/ar\/products\/neem-shampoo/); step("language switch keeps the page");
  } catch (e) { console.error(e); process.exitCode = 1; }
  await browser.close(); server.close();
});
