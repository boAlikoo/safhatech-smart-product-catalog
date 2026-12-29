import { Heart, MapPin, MessageCircle, Search, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import business from '../data/business.json';
import categories from '../data/categories.json';
import { clockLabel, days } from '../utils/hours.js';

function Brand({ shop }) {
  return <Link to="/" className="brand" aria-label={shop.t.home + ' · ' + shop.label(business.name)}>
    <img src={business.logo} width="34" height="34" alt="" /><span>{shop.label(business.name)}</span>
  </Link>;
}

export function Header({ shop, query, setQuery, submitSearch, status }) {
  const { t } = shop;
  return <header className="site-header">
    <div className="store-strip"><div className="shell store-strip-inner">
      <div className="store-location"><MapPin size={14} aria-hidden="true" />{shop.label(business.location)}
        <span className={status.open ? 'live open' : 'live'}>{t[status.open ? 'open' : 'closed']}</span>
        {status.open && <span className="closing-time">· {clockLabel(status.closes, shop.language)}</span>}
      </div>
      <div className="preferences">
        <label><span className="sr-only">{t.language}</span>
          <select aria-label={t.language} value={shop.language} onChange={(event) => shop.setLanguage(event.target.value)}>
            <option value="en">EN</option><option value="ar">AR</option>
          </select>
        </label>
        <label><span className="sr-only">{t.currency}</span>
          <select aria-label={t.currency} value={shop.currency} onChange={(event) => shop.setCurrency(event.target.value)}>
            <option>USD</option><option>LBP</option>
          </select>
        </label>
        <Link className="strip-contact" to="/#contact">{t.contact}</Link>
      </div>
    </div></div>
    <div className="shell header-main">
      <Brand shop={shop} />
      <form className="search-box" role="search" onSubmit={(event) => { event.preventDefault(); submitSearch(); }}><input type="search" aria-label={t.search} placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} /><button type="submit" aria-label={t.search}><Search size={18} aria-hidden="true" /></button></form>
      <nav className="header-actions" aria-label={t.support}>
        {shop.features.favorites && <button className="icon-button header-icon" type="button" onClick={() => shop.openPanel('favorites')} aria-label={t.favorites + ' (' + shop.favorites.length + ')'}>
          <Heart size={20} aria-hidden="true" />{shop.favorites.length > 0 && <span className="counter" key={shop.favorites.length}>{shop.favorites.length}</span>}
          <span className="action-label">{t.favorites}</span>
        </button>}
        {shop.features.inquiry && <>
          <button className="icon-button header-icon" type="button" onClick={() => shop.openPanel('cart')} aria-label={t.cart + ' (' + shop.cartCount + ')'}>
            <ShoppingCart size={20} aria-hidden="true" />{shop.cartCount > 0 && <span className="counter" key={shop.cartCount}>{shop.cartCount}</span>}
            {shop.knownSubtotal > 0 && <bdi className="action-label">{shop.price(shop.knownSubtotal)}</bdi>}
          </button>
          <button className="button primary header-inquiry" type="button" onClick={() => shop.openPanel('cart')} aria-label={t.submit}>
            <MessageCircle size={16} aria-hidden="true" /><span>{t.submit}</span>
          </button>
        </>}
      </nav>
    </div>
  </header>;
}

export function Footer({ shop, status }) {
  const { t } = shop;
  const dayLabels = new Intl.DateTimeFormat(shop.language, { weekday: 'short', timeZone: 'UTC' });
  const schedule = [];
  for (const i of [1, 2, 3, 4, 5, 6, 0]) {
    const intervals = business.hours[i];
    const text = intervals.length ? intervals.map(({ opens, closes }) =>
      clockLabel(opens, shop.language) + ' – ' + clockLabel(closes, shop.language)).join(' / ') : t.closed;
    const last = schedule.at(-1);
    if (last?.text === text) last.end = i;
    else schedule.push({ start: i, end: i, text });
  }
  const day = (index) => dayLabels.format(new Date(Date.UTC(2026, 0, 4 + index)));
  const contact = business.demo ? {} : business.contact;
  const contactLinks = [
    [t.phone, contact.phone && 'tel:+' + contact.phone],
    [t.email, contact.email && 'mailto:' + contact.email],
    ['Instagram', contact.instagram],
    [t.location, contact.maps],
  ].filter(([, url]) => url);
  return <footer className="site-footer" id="contact">
    <div className="shell">
      <div className="footer-grid">
        <section><h2>{t.hours}</h2><p><MapPin size={14} aria-hidden="true" />{shop.label(business.address)}</p>
          {schedule.map(({ start, end, text }) => <p key={days[start]}>{day(start)}{start !== end && ' – ' + day(end)} · {text}</p>)}
          <p className={status.open ? 'footer-open' : ''}>{t[status.open ? 'open' : 'closed']} · {t.storeTime}</p>
        </section>
        <section><h2>{t.categories}</h2><div className="footer-categories">{categories.map((category) =>
          <Link key={category.id} to={'/?category=' + category.id} onClick={(event) => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault();
              shop.browse({ category: category.id }, true);
            }
          }}>{shop.label(category.name)}</Link>)}</div>
        </section>
        <section><h2>{t.support}</h2>
          {shop.features.inquiry && <button className="footer-action" type="button" onClick={() => shop.openPanel('cart')}><MessageCircle size={15} aria-hidden="true" />{t.submit}</button>}
          {contactLinks.map(([label, url]) => <a key={label} href={url}>{label}</a>)}
          {business.delivery && <p>{shop.label(business.delivery)}</p>}
          {business.warranty && <p>{shop.label(business.warranty)}</p>}
        </section>
      </div>
      <div className="footer-bottom"><span>{t.concept}</span><span>© {new Date().getFullYear()} {shop.label(business.name)}{business.demo && ' · ' + t.fictional}</span></div>
    </div>
  </footer>;
}
