import { useEffect, useRef } from 'react';
import { Heart, Minus, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Photo({ src, alt, eager = false, className }) {
  const fallback = '/images/placeholder.svg';
  return <img key={src} src={src || fallback} alt={alt} decoding="async" loading={eager ? 'eager' : 'lazy'}
    className={className} onError={({ currentTarget }) => {
      if (currentTarget.getAttribute('src') !== fallback) currentTarget.src = fallback;
    }} />;
}

export function Favorite({ product, shop, labeled = false }) {
  if (!shop.features.favorites) return null;
  const saved = shop.favorites.includes(product.id);
  const label = shop.t[saved ? 'removeFavorite' : 'saveFavorite'];
  return <button type="button" className={labeled ? 'button secondary' : 'icon-button favorite-button'}
    aria-label={label + ': ' + shop.label(product.name)} aria-pressed={saved}
    onClick={() => shop.toggleFavorite(product.id)}>
    <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{labeled && label}
  </button>;
}

export function Availability({ status, t }) {
  return <span className={'availability ' + status}><span aria-hidden="true" />{t[status]}</span>;
}

export function Quantity({ value, onChange, t }) {
  return <div className="quantity" role="group" aria-label={t.quantity}>
    <button type="button" disabled={value <= 1} aria-label={t.decrease} onClick={() => onChange(value - 1)}><Minus size={15} aria-hidden="true" /></button>
    <output aria-live="polite">{value}</output>
    <button type="button" disabled={value >= 99} aria-label={t.increase} onClick={() => onChange(value + 1)}><Plus size={15} aria-hidden="true" /></button>
  </div>;
}

export function Dialog({ title, t, onClose, children, drawer = true }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [title]);
  return <dialog ref={dialog} className={drawer ? 'dialog drawer' : 'dialog modal'} aria-label={title}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="dialog-panel">
      <header className="dialog-header"><h2 ref={heading} tabIndex={-1}>{title}</h2><button type="button" className="icon-button" aria-label={t.close} onClick={onClose}><X size={20} aria-hidden="true" /></button></header>
      {children}
    </section>
  </dialog>;
}

export function Missing({ shop }) {
  return <div className="shell empty-state"><h1>{shop.t.unknown}</h1><p>{shop.t.unknownHint}</p><Link className="button primary" to="/">{shop.t.back}</Link></div>;
}
