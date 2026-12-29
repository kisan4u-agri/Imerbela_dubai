# Imerbela Dubai

Online store for Imerbela in the UAE, with two kinds of buyers: customers and approved dealers.

| App | Port | What it is |
| --- | --- | --- |
| `apps/web` | 3000 | Storefront. Separate phone and desktop designs, English and Arabic |
| `apps/dashboard` | 3001 | Admin: orders, products, stock, dealer applications, invoices, settings |

`packages/db` holds the Prisma schema and seed, `packages/orders` the cart, checkout, stock and VAT rules, `packages/auth` sign-in.

## Run it locally

You need Node 22, pnpm and PostgreSQL 16 (`docker compose up -d` starts one).

```
cp .env.example .env      # then set the two secrets
pnpm install
pnpm db:setup             # creates the tables and the starting catalogue
pnpm demo:logins          # writes test logins to demo-logins.txt (not committed)
pnpm dev
```

Emails and login codes are printed in the terminal until SMTP is set in `.env`.

## Customers and dealers

- A product is sold to customers, dealers, or both. Each pack (variant) belongs to one side and has its own price, stock, pieces per pack and minimum order.
- `variantAudienceFor` and `canBuy` in `packages/orders/src/buyer.ts` decide what a buyer can see and buy. Every storefront query and the checkout go through them.
- A dealer applies at `/dealer/apply` with a trade licence. Approving in the admin turns on dealer packs and prices at once; suspending turns them off.
- Licences are stored in `PRIVATE_DIR` and only open for signed-in admins.

## Home page and theme

- Settings > Home page in the admin changes the video, its stills, the texts in both languages, the four cards and the "How we started" block. Code defaults are in `packages/orders/src/home.ts`, files in `storage/media/site`.
- Hero video: mp4 (H.264), 1920x1080 for desktop and 1080x1920 for phones, best under 10 MB, 40 MB at most. A sound button appears when the file has sound.
- Stores in the admin fills the "Find us near you" row. With no visible store the row is hidden.
- Colours, fonts and every page style are in `apps/web/app/globals.css`; change the variables at the top.

## Before going live

- The home page video is a stand-in and the stores are samples.

- The AED prices in `packages/db/scripts/catalogue.ts` are placeholders.
- Set the TRN, legal name, bank details and delivery fees in Settings, and write the policy pages.
- Card payment is not connected. Customers pay cash on delivery; dealers can also pay by bank transfer.

## Checks

`pnpm typecheck`, `pnpm build`, and `pnpm test:e2e` (needs Playwright, a freshly seeded database and both apps running).
