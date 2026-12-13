import { formatPrice, translate, variantLabel } from './catalog.js';

export function storageKey(id) {
  return 'safhatech:' + id + ':catalog:v1';
}

export function readPreferences(id, storage) {
  try {
    const parsed = JSON.parse((storage ?? globalThis.localStorage).getItem(storageKey(id)));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function savePreferences(id, preferences) {
  try {
    globalThis.localStorage.setItem(storageKey(id), JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

export function quantity(value) {
  const whole = Number(value);
  return Number.isFinite(whole) ? Math.min(99, Math.max(1, Math.trunc(whole))) : 1;
}

export function resolveEntry(products, entry) {
  const product = products.find((item) => item.id === entry?.productId);
  if (!product) return null;
  const variant = product.variants?.find((item) => item.id === entry.variantId);
  if (product.variants?.length && (!variant || variant.availability === 'out-of-stock')) return null;
  return { product, variant, quantity: quantity(entry.quantity), price: variant ? variant.price : product.price };
}

export function entryKey(entry) {
  return entry.productId + ':' + (entry.variantId ?? '');
}

export function updateCart(cart, entry, merge = false) {
  const key = entryKey(entry);
  const previous = cart.find((item) => entryKey(item) === key);
  const count = entry.quantity < 1 ? 0 : quantity(entry.quantity + (merge ? previous?.quantity ?? 0 : 0));
  if (!count) return cart.filter((item) => entryKey(item) !== key);
  const next = { productId: entry.productId, variantId: entry.variantId ?? null, quantity: count };
  return previous ? cart.map((item) => entryKey(item) === key ? next : item) : [...cart, next];
}

export function restoreCart(products, value) {
  return (Array.isArray(value) ? value : []).reduce((cart, entry) => {
    const row = resolveEntry(products, entry);
    return row ? updateCart(cart, { productId: row.product.id, variantId: row.variant?.id, quantity: row.quantity }, true) : cart;
  }, []);
}

export function restoreFavorites(products, value) {
  return Array.isArray(value) ? [...new Set(value.filter((id) => products.some((product) => product.id === id)))] : [];
}

export function subtotal(rows) {
  return rows.reduce((sum, line) => line.price === null ? sum : sum + Math.round(line.price * 100) * line.quantity, 0) / 100;
}

export function whatsappLink(business, message) {
  const phone = business.contact.whatsapp;
  if (business.demo || !/^[1-9]\d{6,14}$/.test(phone)) return null;
  const url = new URL('https://wa.me/' + phone);
  url.searchParams.set('text', message);
  return url.href;
}

export function inquiryMessage({ business, rows, note, language, currency, exchangeRate, text }) {
  const price = (value) => formatPrice(value, currency, language, exchangeRate);
  const lines = rows.map((row, index) => {
    const variant = variantLabel(row.product, row.variant, language);
    const amount = row.price === null ? text.confirmPrice : price(row.price * row.quantity);
    return (index + 1) + '. ' + translate(row.product.name, language) + (variant ? ' (' + variant + ')' : '') +
      ' × ' + row.quantity + ' · ' + amount;
  });
  if (rows.some((row) => row.price !== null)) lines.push('', text.subtotal + ': ' + price(subtotal(rows)));
  if (note.trim()) lines.push('', text.note + ': ' + note.trim().slice(0, 500));
  return [text.inquiryGreeting.replace('{business}', translate(business.name, language)), '', ...lines].join('\n').trim();
}
