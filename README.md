# Tarek Cell Smart Product Catalog

Safhatech Product 03 is a static English and Arabic electronics catalog. The Tarek Cell store, prices, and stock shown here are demonstration content.

## Run locally

Use Node.js 22 LTS or newer from this folder.

```sh
npm ci
npm run dev
```

Run `npm run validate`, `npm test`, and `npm run lint` before handover. Use `npm run build` to validate data and build into `dist/`, then `npm run preview` to review that build locally.

## How it works

- `src/data/` contains all editable catalog, brand, business, hero, palette, and settings JSON. `src/locales/` contains English and Arabic interface strings.
- React Router defines the catalog at `/` and each product at `/products/:slug`. The details route reads the product slug, and the catalog uses the `category` query parameter for category links.
- `App.jsx` owns language, currency, favorites, inquiry cart, and overlays. The pages and components receive the values and actions they need as props.
- LocalStorage keys use `safhatech:<client-id>:catalog:v1`. Only product and variant IDs, quantities, favorites, and preferences are saved. On reload, removed IDs and unavailable variant combinations are discarded and prices are recalculated.
- `src/utils/` contains filtering, money formatting, variant selection, storage, and Beirut-time hours. Inquiry cart entries merge by product and variant. Unknown prices are kept separate from the known-price estimate.
- WhatsApp inquiries are generated as text. The demo provides a copyable preview. A live client can configure its verified number to enable an encoded WhatsApp draft. The visitor chooses whether to send it.
- `src/index.css` holds the visual design. Its "Product-stage layer" adds the hero spotlight, lifting product cards, favourite and counter pops, the drawer and photo transitions, and scroll reveals. `src/hooks/useReveal.js` drives the reveals. Visitors who prefer reduced motion get a static page.
- `scripts/validate.js` checks IDs, relationships, asset paths, translations, prices, hours, contact URLs, and variant combinations. `tests/` uses Node’s built-in test runner.

## Stack

React and React DOM render the UI. React Router handles routes, Vite builds the static app, Tailwind CSS supplies base styles and utilities, and Lucide React supplies icons. The browser handles persistence and clipboard actions. Vite’s project-specific temporary cache supports Windows workspaces.

## Customize and deploy

Use the [Customization Guide](./CUSTOMIZATION_GUIDE.md). The app is independent of the parent Safhatech workspace. Use a Vite preset with `npm ci`, `npm run build`, and `dist` on Vercel. Import the repository root and use Node.js 22.x or newer. The included configuration rewrites product routes to the SPA entry point. On another static host, configure the same route fallback. No environment variables are required. Use HTTPS for clipboard and native sharing where supported.

## Photography

The 19 visuals in `public/images/hero/` and `public/images/products/` were created individually with the built-in ImageGen tool and optimized as WebP. They are illustrative depictions of branded products. For a live store, replace them with client-owned or authorized images that match the exact SKU. The approved design references are maintained outside the runnable project and are excluded from the app.

<details>
<summary>Image generation prompts</summary>

Prompt template

```text
Premium electronics ecommerce studio product photo. Subject: {subject}. Centered full product for generous containment, pale neutral white gray #F7F8FA seamless backdrop, soft light and subtle natural shadows, sharp materials, front-three-quarter product photography, no overlay, no text, no labels, no borders.
```

The hero used a landscape 3:2 composition. Product images used a square composition.

- `hero/electronics.webp` — wide banner product group on white cylindrical podiums, titanium iPhone-like triple-camera smartphone, angular graphite smartphone and ivory premium over-ear headphones, all clustered on the right, pale cool gray seamless background
- `products/iphone.webp` — desert titanium iPhone 16 Pro Max, front and rear views standing side by side with orange black screen
- `products/iphoneSide.webp` — desert titanium iPhone 16 Pro Max, rear three-quarter view showing the three camera lenses and slim body
- `products/galaxy.webp` — Samsung Galaxy S24 Ultra titanium gray front and rear with black silver screen and stylus
- `products/airpods.webp` — Apple AirPods 4 white earbuds in their open compact charging case
- `products/tablet.webp` — Apple iPad Air M2 11 inch in sky blue, front device with blue abstract display
- `products/watch.webp` — black Apple Watch Series 10 with black sport band on an angle
- `products/xiaomi.webp` — Xiaomi 14 Ultra black smartphone front and rear with circular camera island
- `products/anker.webp` — Anker 737 tall black power bank with small display
- `products/jbl.webp` — black JBL Tune 720BT over-ear headphones at three-quarter angle
- `products/belkin.webp` — white Belkin three-in-one magnetic wireless charging stand with black phone, watch and white earbuds case
- `products/iphone15.webp` — natural titanium iPhone 15 Pro front and back with brushed gray screen
- `products/galaxy24.webp` — Samsung Galaxy S24 Onyx Black front and rear slim flat display
- `products/airpro.webp` — AirPods Pro 2 white earbuds with silicone tips and open charging case
- `products/charger.webp` — compact white Anker 30 watt USB-C wall charger with EU pins
- `products/case.webp` — burgundy silicone MagSafe iPhone case with clean triple camera cutout
- `products/cable.webp` — white coiled braided USB-C to USB-C cable with both connector tips visible
- `products/portable.webp` — small white 10000mAh pocket power bank with a single short USB-C cable
- `products/buds.webp` — black Samsung Galaxy Buds3 Pro in open charging case with transparent lid

</details>

Category selections and submitted searches appear in the URL. Typing previews matches without scrolling. Browser Back and Forward restore the prior scroll position and keep the current session’s sidebar filters, sort, and view mode. Variant-specific photos are configured in `products.json`, and other gallery photos are marked as references when a variant is selected.
