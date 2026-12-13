# Customize the Smart Product Catalog

Copy `Source-Code/` for each client. Keep the client’s repository and deployment independent. Paths below are relative to the copied folder.

| Edit | Purpose |
| --- | --- |
| `src/data/business.json` | Identity, stable client ID, logo, hours, contacts, demo mode, metadata and optional services |
| `src/data/hero.json` and `theme.json` | Homepage promotion and palette |
| `src/data/categories.json`, `brands.json`, `products.json` | Catalog and product relationships |
| `src/data/settings.json` | Language, currency, rate, page size and features |
| `src/locales/en.json` and `ar.json` | Interface text and inquiry wording |
| `public/images/` and `index.html` | Local images, logo, favicon, font loading and crawler-visible metadata |

Keep `src/components/`, `src/pages/`, `src/utils/` and `App.jsx` for shared product behavior.

## 1. Client identity, contact and hours

Replace the business object with the client’s information. Use a unique, stable client ID. Changing it starts fresh browser storage. Use verified contact destinations and leave any unused values blank.

```json
{
  "id": "ahmad-cell",
  "name": { "en": "Ahmad Cell", "ar": "أحمد سيل" },
  "location": { "en": "Zahle, Lebanon", "ar": "زحلة، لبنان" },
  "address": { "en": "Zahle, Lebanon", "ar": "زحلة، لبنان" },
  "logo": "/images/branding/mark.svg",
  "demo": true,
  "timezone": "Asia/Beirut",
  "hours": [
    [],
    [{ "opens": "09:00", "closes": "13:00" }, { "opens": "15:00", "closes": "19:00" }],
    [{ "opens": "09:00", "closes": "19:00" }],
    [{ "opens": "09:00", "closes": "19:00" }],
    [{ "opens": "09:00", "closes": "19:00" }],
    [{ "opens": "09:00", "closes": "19:00" }],
    [{ "opens": "09:00", "closes": "18:00" }]
  ],
  "contact": { "phone": "", "whatsapp": "", "instagram": "", "maps": "", "email": "" },
  "metadata": {
    "title": { "en": "Ahmad Cell | Electronics", "ar": "أحمد سيل | إلكترونيات" },
    "description": { "en": "Browse our electronics catalog.", "ar": "تصفّح كتالوج الإلكترونيات." }
  },
  "delivery": null,
  "warranty": null
}
```

Days run from Sunday at index 0 to Saturday at index 6. An empty array is closed. Use 24-hour local times. A close earlier than its open carries into the following day. Use `24:00` to close at midnight. Opening status uses the configured timezone. Define delivery or warranty with an `{ "en": "...", "ar": "..." }` object only when the client confirms the terms.

Keep `demo: true` for portfolio copies. For a verified live store, set it to `false` and enter the WhatsApp number as international digits without a plus sign. For a public phone, use the same format. Instagram and Maps accept verified HTTPS URLs for the respective services. Check the draft recipient and contents before handover.

## 2. Hero, colors, logo, and metadata

Place the client logo in `public/images/branding/`, update `business.logo`, and change the icon link in `index.html` when the favicon changes. Set `primary`, `primaryDark`, `ink`, and related colors in `theme.json`. Keep all existing theme keys. Adjust font imports in `index.html` and font declarations in `src/index.css` for a client typography change. Check both language layouts.

```json
{
  "title": { "en": "Find your next phone.", "ar": "اعثر على هاتفك القادم." },
  "description": { "en": "Browse phones and accessories.", "ar": "تصفّح الهواتف والإكسسوارات." },
  "image": "/images/hero/electronics.webp",
  "alt": { "en": "Phones on display stands", "ar": "هواتف على منصات عرض" }
}
```

Update the static title, description, and Open Graph tags in `index.html` as part of publishing. Set the `og:image` to the deployed asset’s absolute HTTPS URL for social crawlers.

## 3. Categories, brands, and products

Append category and brand objects to their respective JSON arrays. Choose an icon from `Smartphone`, `Tablet`, `Headphones`, `Watch`, `Cable`, `Plug`, or `BatteryCharging`. Reuse the exact IDs in each product.

```json
{ "id": "phones", "name": { "en": "Phones", "ar": "هواتف" }, "icon": "Smartphone" }
```

```json
{ "id": "north", "name": { "en": "North", "ar": "نورث" } }
```

Append a product to `products.json`. Add its image first inside `public/images/products/` and reference it by `/images/products/filename.webp`. Use descriptive photos and provide accurate bilingual names and text. Images use the product name as alternative text. Use an empty images array only when an honest placeholder is needed.

```json
{
  "id": "north-phone",
  "slug": "north-phone",
  "categoryId": "phones",
  "brandId": "north",
  "name": { "en": "North Phone", "ar": "هاتف نورث" },
  "summary": { "en": "128 GB · Blue", "ar": "١٢٨ غيغابايت · أزرق" },
  "description": { "en": "A compact smartphone with USB-C.", "ar": "هاتف ذكي صغير بمنفذ USB-C." },
  "price": 299,
  "originalPrice": 349,
  "availability": "in-stock",
  "featured": true,
  "arrivalDate": "2026-12-10",
  "storage": "128gb",
  "images": ["/images/products/north-phone.webp"],
  "specifications": [
    { "label": { "en": "Port", "ar": "المنفذ" }, "value": { "en": "USB-C", "ar": "USB-C" } }
  ],
  "highlights": [{ "icon": "BatteryCharging", "en": "USB-C charging", "ar": "شحن USB-C" }],
  "relatedIds": []
}
```

Prices are USD amounts with up to two decimal places. Set `price: null` for Ask for Price. Use `in-stock`, `limited`, `pre-order`, or `out-of-stock`. Valid offers appear automatically when `originalPrice` exceeds the displayed price. Remove `originalPrice` to end the offer. The comparison should refer to the same configuration. Dates determine Latest Arrivals. Remove a product object to delete it and remove references to its ID from other products’ `relatedIds`.

## 4. Variant combinations

Add these fields to a product when buyers should pick a configuration. Any option group is supported. Each listed variant is a complete combination. Put the preferred available combination first. If an earlier option changes, the details page selects a compatible combination. Later options that cannot be combined with earlier selections are disabled.

```json
{
  "options": [
    {
      "id": "color",
      "label": { "en": "Color", "ar": "اللون" },
      "values": [
        { "id": "blue", "label": { "en": "Blue", "ar": "أزرق" }, "swatch": "#2554a0" }
      ]
    },
    {
      "id": "storage",
      "label": { "en": "Storage", "ar": "التخزين" },
      "values": [
        { "id": "128gb", "label": { "en": "128 GB", "ar": "١٢٨ غيغابايت" } },
        { "id": "256gb", "label": { "en": "256 GB", "ar": "٢٥٦ غيغابايت" } }
      ]
    }
  ],
  "variants": [
    {
      "id": "blue-128",
      "options": { "color": "blue", "storage": "128gb" },
      "price": 299,
      "availability": "in-stock",
      "image": "/images/products/north-phone.webp"
    },
    {
      "id": "blue-256",
      "options": { "color": "blue", "storage": "256gb" },
      "price": null,
      "availability": "pre-order"
    }
  ]
}
```

Highlight icons are optional. Choose BatteryCharging, Camera, Cpu, Headphones, Monitor, or Sparkles. Highlights without an icon use Sparkles.

Variant prices are full USD prices. Use `null` to ask for a confirmation, and keep the variant ID stable so saved carts can resolve it. Set `image` only when the photo matches that configuration. When a variant has no matching image, or the visitor chooses another gallery photo, the page identifies the displayed image as a reference.

## 5. Currency and features

```json
{
  "exchangeRate": 90000,
  "defaultCurrency": "USD",
  "defaultLanguage": "en",
  "pageSize": 9,
  "features": { "favorites": true, "offers": true, "inquiry": true }
}
```

The exchange rate is the client’s configured LBP per USD. Existing visitors keep their chosen currency and language for the same client ID. Set individual feature flags to `false` to hide those actions. Use `src/locales/` to edit interface text and keep the same keys in both languages.

## 6. Validate and preview

Run `npm ci`, `npm run validate`, `npm test`, `npm run lint`, and `npm run build`. Use `npm run preview` and refresh a product URL directly. Check the catalog and details in both languages, USD and LBP, availability, variants and the inquiry preview. Publish the `dist/` output with the route fallback described in the README.

The future Safhatech Customization Studio can read and write these JSON files and resolve their stable IDs, paths, and references. Validate proposed data and restrict image paths to approved files under `public/images/` before saving. Run `npm run validate` for IDs, references, prices, and image paths. Shop content is regular JSON and the React source contains the UI behavior.
