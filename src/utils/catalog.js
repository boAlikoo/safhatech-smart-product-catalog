export const emptyFilters = { category: '', brands: [], availability: [], storage: [], min: '', max: '', sort: 'featured' };

export function translate(value, language) {
  return value?.[language] ?? value?.en ?? '';
}

export function searchText(value) {
  return value.normalize('NFKD').toLowerCase().replace(/\p{M}|ـ/gu, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').trim();
}

export function defaultVariant(product) {
  return product.variants?.find((variant) => variant.availability !== 'out-of-stock') ?? null;
}

export function displayPrice(product) {
  return (product.variants?.length ? defaultVariant(product)?.price : product.price) ?? null;
}

export function discount(price, originalPrice) {
  return price !== null && Number.isFinite(originalPrice) && originalPrice > price
    ? Math.round((originalPrice - price) * 100) / 100 : 0;
}

export function convertPrice(usd, rate) {
  return Math.round(Math.round(usd * 100) * rate / 100);
}

export function formatPrice(usd, currency, language, rate) {
  const number = new Intl.NumberFormat(language === 'ar' ? 'ar-LB' : 'en-US', {
    maximumFractionDigits: currency === 'LBP' ? 0 : 2,
  });
  return currency === 'LBP' ? number.format(convertPrice(usd, rate)) + (language === 'ar' ? ' ل.ل.' : ' LBP') : '$' + number.format(usd);
}

export function findVariant(product, current, groupId, valueId) {
  const earlier = product.options.slice(0, product.options.findIndex((group) => group.id === groupId));
  const candidates = product.variants.filter((variant) =>
    variant.availability !== 'out-of-stock' && variant.options[groupId] === valueId &&
    (!current || earlier.every(({ id }) => variant.options[id] === current.options[id])));
  return candidates.find((variant) =>
    Object.entries(current?.options ?? {}).every(([key, value]) => key === groupId || variant.options[key] === value)
  ) ?? candidates[0] ?? null;
}

export function variantLabel(product, variant, language) {
  if (!variant) return '';
  return product.options.map((group) =>
    translate(group.values.find((value) => value.id === variant.options[group.id])?.label, language)
  ).join(' · ');
}

export function filterProducts(products, categories, brands, filters, query, language) {
  const terms = searchText(query).split(/\s+/).filter(Boolean);
  const names = (items, id) => Object.values(items.find((item) => item.id === id)?.name ?? {});
  return products.filter((product) => {
    if (filters.category && product.categoryId !== filters.category) return false;
    if (filters.brands.length && !filters.brands.includes(product.brandId)) return false;
    const source = product.variants?.length ? product.variants : [product];
    if (!source.some((item) => {
      const storage = item.options?.storage ?? product.storage;
      if (filters.availability.length && !filters.availability.includes(item.availability)) return false;
      if (filters.storage.length && !filters.storage.includes(storage)) return false;
      if (filters.min === '' && filters.max === '') return true;
      return item.price !== null && (filters.min === '' || item.price >= Number(filters.min)) &&
        (filters.max === '' || item.price <= Number(filters.max));
    })) return false;
    const haystack = searchText([...Object.values(product.name), ...names(brands, product.brandId),
      ...names(categories, product.categoryId), ...Object.values(product.summary ?? {})].join(' '));
    return terms.every((term) => haystack.includes(term));
  }).sort((a, b) => {
    if (filters.sort === 'latest') return b.arrivalDate.localeCompare(a.arrivalDate);
    if (filters.sort === 'name') return translate(a.name, language).localeCompare(translate(b.name, language), language);
    if (filters.sort === 'low' || filters.sort === 'high') {
      const first = displayPrice(a), second = displayPrice(b);
      if (first === null || second === null) return Number(first === null) - Number(second === null);
      return filters.sort === 'low' ? first - second : second - first;
    }
    return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  });
}

export function catalogParams(search, changes) {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value.trim()) params.set(key, value.trim());
    else params.delete(key);
  }
  return params;
}
