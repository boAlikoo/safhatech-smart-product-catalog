import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BatteryCharging, Camera, Check, ChevronRight, Cpu, Headphones, MessageCircle, Monitor, Share2, ShoppingCart, Sparkles } from 'lucide-react';
import products from '../data/products.json';
import categories from '../data/categories.json';
import business from '../data/business.json';
import { Availability, Favorite, Missing, Photo, Quantity } from '../components/Common.jsx';
import { defaultVariant, discount, displayPrice, findVariant, variantLabel } from '../utils/catalog.js';

const highlightIcons = { BatteryCharging, Camera, Cpu, Headphones, Monitor, Sparkles };

function Details({ product, shop }) {
  const { t } = shop;
  const [variant, setVariant] = useState(() => defaultVariant(product));
  const [photo, setPhoto] = useState(null);
  const [count, setCount] = useState(1);
  const [shareFeedback, setShareFeedback] = useState('');
  const name = shop.label(product.name);
  const category = categories.find(({ id }) => id === product.categoryId);
  const requiresVariant = Boolean(product.variants?.length);
  const selectable = !requiresVariant || Boolean(variant);
  const price = variant ? variant.price : requiresVariant ? null : product.price;
  const image = photo ?? variant?.image ?? product.images[0];
  const isVariantImage = Boolean(variant?.image && image === variant.image);
  const photos = [...new Set([...product.images, ...(variant?.image ? [variant.image] : [])])];
  const related = product.relatedIds?.map((id) => products.find((item) => item.id === id)).filter(Boolean)
    ?? products.filter((item) => item.categoryId === product.categoryId && item.id !== product.id).slice(0, 4);
  const row = { product, variant, quantity: count, price };

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareFeedback(t.linkCopied);
    } catch (error) {
      if (error?.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        setShareFeedback(t.linkCopied);
      } catch {
        setShareFeedback(t.linkFallback + ': ' + url);
      }
    }
  }

  return <div className="shell details-page">
    <nav className="breadcrumbs" aria-label={t.categories}>
      <Link to="/" aria-label={t.back}><ArrowLeft className="rtl-mirror" size={15} aria-hidden="true" />{t.home}</Link>
      <ChevronRight className="rtl-mirror" size={14} aria-hidden="true" />
      <Link to={'/?category=' + category.id}>{shop.label(category.name)}</Link>
      <ChevronRight className="rtl-mirror" size={14} aria-hidden="true" /><span aria-current="page">{name}</span>
    </nav>
    <div className="details-grid">
      <div className="detail-media">
        <div className="main-photo"><Photo src={image} alt={isVariantImage ? name + ': ' + variantLabel(product, variant, shop.language) : name} eager /></div>
        {variant && !isVariantImage && image && <p className="gallery-note small muted">{t.referencePhoto}</p>}
        {photos.length > 1 && <div className="thumbnails">
          {photos.map((src, index) => <button key={src} type="button" aria-pressed={image === src} aria-label={t.thumbnail + ' ' + (index + 1)}
            onClick={() => setPhoto(src)}><Photo src={src} alt="" /></button>)}
        </div>}
        <div className="photo-actions"><Favorite product={product} shop={shop} labeled />
          <button type="button" className="button secondary" onClick={share}><Share2 size={16} aria-hidden="true" />{t.share}</button>
        </div>
        {shareFeedback && <p className="small break-text" role="status">{shareFeedback}</p>}
      </div>
      <header className="details-title">
        <p className="muted">{shop.brandName(product.brandId)}</p>
        <h1>{name}</h1>
        <p className="muted">{variantLabel(product, variant, shop.language) || shop.label(product.summary)}</p>
        <Availability status={variant?.availability ?? product.availability} t={t} />
      </header>
      <div className="details-info">
        <div className="price-panel"><strong>{price === null ? t.ask : <bdi>{shop.price(price)}</bdi>}</strong>
          {discount(price, product.originalPrice) > 0 && <del><bdi>{shop.price(product.originalPrice)}</bdi></del>}
          {price !== null && <p className="small muted">≈ <bdi>{shop.price(price, shop.currency === 'USD' ? 'LBP' : 'USD')}</bdi> · {t.rate}</p>}
        </div>
        {product.options?.map((group) => <fieldset className="variant-group" key={group.id}>
          <legend>{shop.label(group.label)}{variant && <span> · {shop.label(group.values.find(({ id }) => id === variant.options[group.id])?.label)}</span>}</legend>
          <div className="variant-options">{group.values.map((value) => {
            const match = findVariant(product, variant, group.id, value.id);
            const selected = variant?.options[group.id] === value.id;
            return <button className={value.swatch ? 'variant swatch-choice' : 'variant'} type="button" key={value.id}
              disabled={!match} aria-pressed={selected} onClick={() => { setVariant(match); setPhoto(null); }}>
              {value.swatch && <span className="swatch" aria-hidden="true" style={{ backgroundColor: value.swatch }} />}
              <span>{shop.label(value.label)}</span>
              {!value.swatch && match?.price != null && <bdi>{shop.price(match.price)}</bdi>}
            </button>;
          })}</div>
        </fieldset>)}
        {product.highlights?.length > 0 && <ul className="highlights">{product.highlights.map((item) => {
          const Icon = highlightIcons[item.icon] ?? Sparkles;
          return <li key={item.en}><Icon size={18} aria-hidden="true" />{shop.label(item)}</li>;
        })}</ul>}
        {shop.features.inquiry && <>
          <div className="detail-order"><Quantity value={count} onChange={setCount} t={t} />
            <button type="button" className="button primary" disabled={!selectable} onClick={() => shop.preview([row])}><MessageCircle size={18} aria-hidden="true" />{t.direct}</button>
          </div>
          <button type="button" className="button secondary detail-add" disabled={!selectable}
            onClick={() => shop.add(product, variant, count)}><ShoppingCart size={18} aria-hidden="true" />{t.add}</button>
          {!selectable && <p className="small muted">{t.noVariants}</p>}
        </>}
        {(business.delivery || business.warranty) && <div className="services">
          {[business.warranty, business.delivery].filter(Boolean).map((item) => <span key={item.en}><Check size={15} aria-hidden="true" />{shop.label(item)}</span>)}
        </div>}
      </div>
    </div>
    <div className="spec-panel" data-reveal>
      <section><h2>{t.specs}</h2>
        {product.specifications?.length > 0 && <dl>{product.specifications.map(({ label, value }) =>
          <div key={label.en}><dt>{shop.label(label)}</dt><dd>{shop.label(value)}</dd></div>)}</dl>}
        <h3>{t.description}</h3><p>{shop.label(product.description)}</p>
      </section>
    </div>
    {!!related.length && <section className="related"><h2>{t.related}</h2><div className="related-list">{related.map((item, index) =>
      <article className="related-item" key={item.id} data-reveal style={{ '--i': index }}><Link to={'/products/' + item.slug}><Photo src={item.images[0]} alt={shop.label(item.name)} />
        <span>{shop.label(item.name)}<strong>{displayPrice(item) === null ? t.ask : <bdi>{shop.price(displayPrice(item))}</bdi>}</strong></span></Link>
        <Favorite product={item} shop={shop} />
      </article>)}</div></section>}
  </div>;
}

export default function ProductDetails({ shop }) {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);
  return product ? <Details key={product.id} product={product} shop={shop} /> : <Missing shop={shop} />;
}
