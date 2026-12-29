# Imerbela Dubai, static site

A plain website: products, story, stores and contact, in English (`/`) and Arabic (`/ar`). Buying happens on Amazon and Noon. There is no server, database, login or admin.

The full shop with bag, checkout, dealer accounts and admin is on the branch `claude/project-thread-5fm210`.

## Run and build

You need Node 22 and pnpm.

```
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # writes the finished site to out/, ready for any web host
pnpm test         # checks the build: every page, links, search (needs Playwright)
pnpm links        # lists missing Amazon and Noon links
```

## Change the content

| What | Where |
| --- | --- |
| Amazon and Noon links, products, sizes | `content/products.ts` |
| Home page texts, cards, stores, contact details | `content/site.ts` |
| Hero video and stills | `public/media/site/hero-*` (1920x1080 and 1080x1920, mp4, best under 10 MB) |
| Product photos | `public/media/products` |
| Colours and styles | `app/globals.css`, variables at the top |

## Before going live

- Fill in the shop links. A button without one says "Link coming soon".
- Replace the sample stores and check the contact email in `content/site.ts`.
- The hero video in this repository is a stand-in. The real one is not stored here because the repository is public.
