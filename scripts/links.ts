/** `pnpm links`: shows which Amazon and Noon links are still missing, and any that don't look right. */
import { PRODUCTS } from "../content/products.ts";

const HOSTS = { amazon: /(^|\.)(amazon\.ae|amzn\.(to|eu)|a\.co)$/, noon: /(^|\.)noon\.com$/ };
let open = 0;
for (const p of PRODUCTS)
  for (const v of p.variants)
    for (const shop of ["amazon", "noon"] as const) {
      const name = `${p.title}${v.title && `, ${v.title}`}: ${shop}`;
      let host = "";
      try { host = new URL(v[shop]).hostname; } catch { /* reported below */ }
      if (!v[shop]) { open++; console.log(`missing  ${name}`); }
      else if (!v[shop].startsWith("https://") || !HOSTS[shop].test(host)) { open++; console.log(`check    ${name} (${v[shop]})`); }
    }
console.log(open ? `${open} links to look at` : "All links are in place");
