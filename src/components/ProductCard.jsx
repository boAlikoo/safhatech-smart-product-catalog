import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Availability, Favorite, Photo } from './Common.jsx';
import { defaultVariant, displayPrice, discount } from '../utils/catalog.js';

export default function ProductCard({ product, shop, index = 0 }) {
  const { t } = shop;
  const name = shop.label(product.name);
  const price = displayPrice(product);
  const variant = defaultVariant(product);
  const url = '/products/' + product.slug;
  const hasChoices = Boolean(product.variants?.length);
  const reduction = discount(price, product.originalPrice);
  return <article className="product-card" data-reveal style={{ '--i': index % 3 }}>
    <div className="product-media">
      <Link to={url} aria-label={name}><Photo src={product.images[0]} alt={name} /></Link>
      <Favorite product={product} shop={shop} />
    </div>
    <div className="product-copy">
      <div className="product-title"><h3><Link to={url}>{name}</Link></h3>
        <div className="card-price">{reduction > 0 && <del><bdi>{shop.price(product.originalPrice)}</bdi></del>}
          {price === null ? <span>{t.ask}</span> : <bdi>{shop.price(price)}</bdi>}</div>
      </div>
      <p className="product-spec">{shop.label(product.summary) || shop.brandName(product.brandId)}</p>
      <Availability status={variant?.availability ?? product.availability} t={t} />
      <div className="card-actions">
        <Link className="button primary" to={url} aria-label={t.details + ': ' + name}>{t.details}</Link>
        {shop.features.inquiry && (hasChoices
          ? <Link className="button secondary card-inquiry" to={url} aria-label={t.configuration + ': ' + name}><MessageCircle size={15} aria-hidden="true" /><span>{t.add}</span></Link>
          : <button className="button secondary card-inquiry" type="button" aria-label={t.add + ': ' + name}
            onClick={() => shop.add(product, null, 1)}><MessageCircle size={15} aria-hidden="true" /><span>{t.add}</span></button>)}
      </div>
    </div>
  </article>;
}
