import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BatteryCharging, Cable, Grid2X2, Headphones, LayoutGrid, List, Plug, SlidersHorizontal, Smartphone, Tablet, Watch, X } from 'lucide-react';
import categories from '../data/categories.json';
import brands from '../data/brands.json';
import products from '../data/products.json';
import hero from '../data/hero.json';
import settings from '../data/settings.json';
import { Dialog, Photo } from '../components/Common.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { discount, displayPrice, emptyFilters, filterProducts } from '../utils/catalog.js';
import { useReveal } from '../hooks/useReveal.js';

const icons = { BatteryCharging, Cable, Headphones, Plug, Smartphone, Tablet, Watch };
const availability = ['in-stock', 'limited', 'pre-order', 'out-of-stock'];
const storageValues = [...new Set(products.flatMap((product) =>
  [product.storage, ...(product.variants ?? []).map((variant) => variant.options.storage)].filter(Boolean)))];
const storageLabel = (value) => value.toUpperCase().replace(/(GB|TB)$/, ' $1');

function Sort({ shop, value, change }) {
  return <select className="select-control" aria-label={shop.t.sort} value={value} onChange={(e) => change('sort', e.target.value)}>
    {['featured', 'latest', 'low', 'high', 'name'].map((key) => <option key={key} value={key}>{shop.t[key]}</option>)}
  </select>;
}

function Filters({ shop, filters, change, clear, mobile = false }) {
  const { t } = shop;

  function checks(key, title, options) {
    return <fieldset><legend>{title}</legend>{options.map(({ value, label }) => (
      <label className="check" key={value}><input type="checkbox" checked={filters[key].includes(value)} onChange={({ target }) => {
        change(key, target.checked ? [...filters[key], value] : filters[key].filter((item) => item !== value));
      }} />{label}</label>
    ))}</fieldset>;
  }

  return <div className="filters">
    {!mobile && <h2>{t.filter}</h2>}
    {checks('brands', t.brands, brands.map((brand) => ({ value: brand.id, label: shop.label(brand.name) })))}
    <fieldset><legend>{t.range}</legend><div className="range-inputs">
      {['min', 'max'].map((key) => <label key={key}>{t[key]}<input type="number" min="0" inputMode="decimal"
        value={filters[key]} onChange={(event) => change(key, event.target.value === '' ? '' : String(Math.max(0, Number(event.target.value))))} /></label>)}
    </div></fieldset>
    {checks('availability', t.availability, availability.map((value) => ({ value, label: t[value] })))}
    {storageValues.length > 0 && checks('storage', t.storage, storageValues.map((value) => ({ value, label: storageLabel(value) })))}
    {mobile && <fieldset><legend>{t.sort}</legend><Sort shop={shop} value={filters.sort} change={change} /></fieldset>}
    <button type="button" className="button secondary clear-filters" onClick={() => clear()}>{t.clear}</button>
  </div>;
}

export default function Catalog({ shop, query }) {
  const { t } = shop;
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const [local, setLocal] = useState(emptyFilters);
  const [limit, setLimit] = useState({ key: '', count: settings.pageSize });
  const [filterOpen, setFilterOpen] = useState(false);
  const [list, setList] = useState(false);
  const category = categories.find((item) => item.id === params.get('category'));
  const filters = { ...local, category: category?.id ?? '' };
  const matches = filterProducts(products, categories, brands, filters, query, shop.language);
  const limitKey = JSON.stringify([filters, query, shop.language]);
  const pageSize = limit.key === limitKey ? limit.count : settings.pageSize;
  const promotions = shop.features.offers ? products.filter((product) => discount(displayPrice(product), product.originalPrice) > 0) : [];
  const count = filters.brands.length + filters.storage.length + filters.availability.length +
    Number(filters.min !== '' || filters.max !== '') + Number(Boolean(category));
  const firstCategories = [{ id: '', name: null }, ...categories];
  // Re-scan for scroll reveals whenever the visible product list changes.
  useReveal(limitKey + pageSize + list);

  function change(key, value) {
    setLocal((current) => ({ ...current, [key]: value }));
  }

  function clear(showLatest = false) {
    setLocal(showLatest ? { ...emptyFilters, sort: 'latest' } : emptyFilters);
    shop.browse({ category: '', q: '' }, showLatest);
  }

  const chips = [
    ...(category ? [{ key: 'category', text: shop.label(category.name), clear: () => shop.browse({ category: '', q: query }, true) }] : []),
    ...['brands', 'availability', 'storage'].flatMap((key) => filters[key].map((value) => ({
      key: key + value, text: key === 'brands' ? shop.brandName(value) : key === 'storage' ? storageLabel(value) : t[value],
      clear: () => change(key, filters[key].filter((item) => item !== value)),
    }))),
    ...(filters.min !== '' || filters.max !== '' ? [{ key: 'price', text: t.range, clear: () => setLocal((current) => ({ ...current, min: '', max: '' })) }] : []),
  ];

  return <>
    <div className="catalog-lead">
      <section className="catalog-hero" aria-labelledby="hero-title">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <h1 id="hero-title">{shop.label(hero.title)}</h1>
            <p>{shop.label(hero.description)}</p>
          </div>
          <Photo className="hero-image" src={hero.image} alt={shop.label(hero.alt)} eager />
          <div className="hero-actions">
              <a className="button primary" href="#products-list">{t.explore}<ArrowRight size={16} className="rtl-mirror" aria-hidden="true" /></a>
              <button className="button secondary latest-action" type="button" onClick={() => clear(true)}>{t.latest}</button>
          </div>
        </div>
      </section>
      <div className="shell category-wrapper"><nav className="categories" tabIndex={0} aria-label={t.categories}>
        {firstCategories.map(({ id, name, icon }) => {
          const Icon = id ? icons[icon] ?? LayoutGrid : Grid2X2;
          return <button type="button" className="category" aria-pressed={filters.category === id} key={id}
            onClick={() => shop.browse({ category: id, q: query }, true)}><Icon size={18} aria-hidden="true" /><span>{id ? shop.label(name) : t.all}</span></button>;
        })}
      </nav></div>
    </div>

    <div className="shell catalog-content" id="products-list">
      {promotions.length > 0 && <section className="offers" aria-labelledby="offers-title">
        <h2 id="offers-title">{t.offers}</h2>
        <div className="offers-list" tabIndex={0} role="group" aria-labelledby="offers-title">{promotions.map((offer, index) => {
          const name = shop.label(offer.name);
          const price = displayPrice(offer);
          return <Link key={offer.id} className="offer" to={'/products/' + offer.slug} data-reveal style={{ '--i': index }}>
            <Photo src={offer.images[0]} alt={name} /><span className="offer-copy"><span className="sale-tag">{t.save} <bdi>{shop.price(discount(price, offer.originalPrice))}</bdi></span>
              <strong>{name}</strong><span className="offer-prices"><del><bdi>{shop.price(offer.originalPrice)}</bdi></del> <strong><bdi>{shop.price(price)}</bdi></strong></span>
            </span>
          </Link>;
        })}</div>
      </section>}
      <div className="catalog-layout">
        <aside className="filter-sidebar" data-reveal><Filters shop={shop} filters={filters} change={change} clear={() => clear()} /></aside>
        <section aria-labelledby="results-title" className="results">
          <div className="results-bar">
            <h2 id="results-title" tabIndex={-1} aria-live="polite">{matches.length} {t.products}</h2>
            <div className="desktop-sort"><Sort shop={shop} value={filters.sort} change={change} /></div>
            <div className="mobile-tools">
              <button type="button" className="button secondary" onClick={() => setFilterOpen(true)}><SlidersHorizontal size={16} aria-hidden="true" />{t.filterSort}{count > 0 && ' (' + count + ')'}</button>
              <div className="view-switch">
                <button className="icon-button" type="button" aria-label={t.listView} aria-pressed={list} onClick={() => setList(true)}><List size={18} aria-hidden="true" /></button>
                <button className="icon-button" type="button" aria-label={t.gridView} aria-pressed={!list} onClick={() => setList(false)}><Grid2X2 size={17} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
          {!!chips.length && <div className="filter-chips">{chips.map((chip) =>
            <button type="button" key={chip.key} onClick={chip.clear} aria-label={t.remove + ': ' + chip.text}>{chip.text}<X size={12} aria-hidden="true" /></button>)}</div>}
          {matches.length ? <div className={'product-grid' + (list ? ' list-view' : '')}>{matches.slice(0, pageSize).map((product, index) =>
            <ProductCard product={product} key={product.id} shop={shop} index={index} />)}</div> :
            <div className="empty-state"><h3>{t.empty}</h3><p>{t.emptyHint}</p><button type="button" className="button primary" onClick={() => clear()}>{t.clear}</button></div>}
          {matches.length > pageSize && <div className="load-more"><button type="button" className="button secondary"
            onClick={() => setLimit({ key: limitKey, count: pageSize + settings.pageSize })}>{t.more}</button></div>}
        </section>
      </div>
    </div>
    {filterOpen && <Dialog title={t.filterSort} t={t} onClose={() => setFilterOpen(false)}>
      <Filters shop={shop} filters={filters} change={change} clear={() => clear()} mobile />
      <div className="drawer-actions"><button type="button" className="button primary" onClick={() => setFilterOpen(false)}>{t.results} · {matches.length}</button></div>
    </Dialog>}
  </>;
}
