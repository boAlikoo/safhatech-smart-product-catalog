import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';

export const read = (path) => JSON.parse(readFileSync(new URL('../src/' + path + '.json', import.meta.url), 'utf8'));

export function validateCatalog({ business, hero, products, brands, categories, settings, theme, locales }, checkAsset = () => true) {
  function require(condition, field) {
    if (!condition) throw new Error('Invalid catalog configuration: ' + field);
  }

  function bilingual(value, field) {
    require(['en', 'ar'].every((key) => typeof value?.[key] === 'string' && value[key].trim()), field);
  }

  function identifier(id, field) {
    require(typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id), field);
  }

  function unique(items, field) {
    require(Array.isArray(items), field);
    for (const item of items) identifier(item.id, field + ' ID');
    require(new Set(items.map((item) => item.id)).size === items.length, field + ' duplicate ID');
  }

  function asset(value, field) {
    require(typeof value === 'string' && /^\/images\/(?:[\w-]+\/)*[\w-]+\.(webp|png|jpe?g|avif|svg)$/i.test(value) && checkAsset(value), field + ' asset: ' + value);
  }

  function price(value, field) {
    require(value === null || (Number.isFinite(value) && value >= 0 && Math.abs(value * 100 - Math.round(value * 100)) < 0.00001), field);
  }

  function date(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  }

  const knownStatuses = ['in-stock', 'limited', 'pre-order', 'out-of-stock'];
  identifier(business.id, 'business.id');
  require(typeof business.demo === 'boolean', 'business.demo');
  for (const key of ['name', 'location', 'address']) bilingual(business[key], 'business.' + key);
  for (const key of ['title', 'description']) bilingual(business.metadata[key], 'business.metadata.' + key);
  for (const key of ['delivery', 'warranty']) if (business[key]) bilingual(business[key], 'business.' + key);
  require(typeof business.timezone === 'string' && business.timezone.length > 0, 'business.timezone');
  new Intl.DateTimeFormat('en', { timeZone: business.timezone });
  require(Array.isArray(business.hours) && business.hours.length === 7, 'business.hours');
  for (const day of business.hours) {
    require(Array.isArray(day), 'business.hours day');
    for (const { opens, closes } of day) {
      require(typeof opens === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(opens) &&
        typeof closes === 'string' && /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/.test(closes) && opens !== closes, 'opening interval');
    }
  }
  for (const key of ['whatsapp', 'phone']) require(typeof business.contact[key] === 'string' &&
    (business.contact[key] === '' || /^[1-9]\d{6,14}$/.test(business.contact[key])), 'contact.' + key);
  for (const [key, hosts] of Object.entries({ instagram: ['www.instagram.com','instagram.com'], maps: ['maps.google.com','maps.app.goo.gl','www.google.com'] })) {
    const value = business.contact[key];
    require(typeof value === 'string', 'contact.' + key);
    if (!value) continue;
    const url = URL.canParse(value) ? new URL(value) : null;
    require(url?.protocol === 'https:' && hosts.includes(url.hostname) && !url.username && !url.password, 'contact.' + key);
  }
  require(typeof business.contact.email === 'string' && (!business.contact.email || /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(business.contact.email)), 'contact.email');
  asset(business.logo, 'business.logo');
  asset(hero.image, 'hero.image');
  for (const key of ['title','description','alt']) bilingual(hero[key], 'hero.' + key);
  require(Number.isFinite(settings.exchangeRate) && settings.exchangeRate > 0, 'settings.exchangeRate');
  require(Number.isSafeInteger(settings.pageSize) && settings.pageSize > 0, 'settings.pageSize');
  require(['USD','LBP'].includes(settings.defaultCurrency) && ['en','ar'].includes(settings.defaultLanguage), 'default preferences');
  for (const key of ['offers','favorites','inquiry']) require(typeof settings.features[key] === 'boolean', 'feature ' + key);
  for (const key of ['primary','primaryDark','ink','muted','line','surface','canvas','footer','success','warning','danger'])
    require(/^#[0-9a-f]{6}$/i.test(theme[key]), 'theme.' + key);
  require(Object.keys(locales.en).length === Object.keys(locales.ar).length, 'locale key count');
  for (const key of Object.keys(locales.en)) bilingual({ en: locales.en[key], ar: locales.ar[key] }, 'locale ' + key);
  for (const [key, list] of Object.entries({ categories, brands, products })) unique(list, key);
  for (const entry of [...categories, ...brands]) bilingual(entry.name, entry.id + '.name');
  require(new Set(products.map((p) => p.slug)).size === products.length, 'duplicate product slug');
  for (const p of products) {
    const id = p.id;
    identifier(p.slug, 'slug ' + id);
    require(categories.some((c) => c.id === p.categoryId), 'category for ' + id);
    require(brands.some((b) => b.id === p.brandId), 'brand for ' + id);
    for (const field of ['name','description']) bilingual(p[field], id + '.' + field);
    if (p.summary) bilingual(p.summary, id + '.summary');
    if (p.featured !== undefined) require(typeof p.featured === 'boolean', id + '.featured');
    require(date(p.arrivalDate), id + '.arrivalDate');
    require(knownStatuses.includes(p.availability), id + '.availability');
    price(p.price, id + '.price');
    if (p.originalPrice !== undefined) price(p.originalPrice, id + '.originalPrice');
    require(Array.isArray(p.images), id + '.images');
    p.images.forEach((image) => asset(image, id + '.images'));
    for (const highlight of p.highlights ?? []) {
      bilingual(highlight, id + '.highlight');
      require(highlight.icon === undefined || ['BatteryCharging', 'Camera', 'Cpu', 'Headphones', 'Monitor', 'Sparkles'].includes(highlight.icon), id + '.highlight.icon');
    }
    for (const spec of p.specifications ?? []) {
      bilingual(spec.label, id + '.spec label');
      bilingual(spec.value, id + '.spec value');
    }
    for (const related of p.relatedIds ?? []) require(related !== id && products.some((item) => item.id === related), id + '.relatedIds');
    const options = p.options ?? [], variants = p.variants ?? [];
    unique(options, id + '.options'); unique(variants, id + '.variants');
    require(Boolean(options.length) === Boolean(variants.length), id + '.variants must match options');
    for (const group of options) {
      bilingual(group.label, id + '.option label');
      unique(group.values, id + '.option values');
      for (const value of group.values) {
        bilingual(value.label, id + '.option value');
        if (value.swatch) require(/^#[0-9a-f]{6}$/i.test(value.swatch), id + '.swatch');
      }
    }
    const combinations = new Set();
    for (const variant of variants) {
      require(knownStatuses.includes(variant.availability), variant.id + '.availability');
      price(variant.price, variant.id + '.price');
      require(variant.options && Object.keys(variant.options).length === options.length, variant.id + '.options');
      for (const group of options) require(group.values.some(({ id }) => variant.options[group.id] === id), variant.id + ' missing option ' + group.id);
      const key = JSON.stringify(options.map((group) => variant.options[group.id]));
      require(!combinations.has(key), id + ' duplicate combination');
      combinations.add(key);
      if (variant.image) asset(variant.image, variant.id + '.image');
    }
  }
}

export function configuredData() {
  return {
    ...Object.fromEntries(['business','hero','products','brands','categories','settings','theme'].map((key) => [key, read('data/' + key)])),
    locales: { en: read('locales/en'), ar: read('locales/ar') },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const data = configuredData();
  validateCatalog(data, (path) => existsSync(fileURLToPath(new URL('../public' + path, import.meta.url))));
  console.log('Validated catalog data and local assets (' + data.products.length + ' products).');
}
