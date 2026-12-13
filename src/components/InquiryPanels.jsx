import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clipboard, MessageCircle, ShoppingCart, Trash2 } from 'lucide-react';
import { Dialog, Photo, Quantity } from './Common.jsx';
import { entryKey } from '../utils/inquiry.js';
import { variantLabel } from '../utils/catalog.js';

export default function InquiryPanels({ panel, shop, close, rows, draft, setNote, note }) {
  const [feedback, setFeedback] = useState('');
  const messageField = useRef(null);
  const { t } = shop;
  const title = t[panel];
  const savedRows = shop.products.filter((product) => shop.favorites.includes(product.id));
  const known = rows.some((row) => row.price !== null);
  const unknownCount = rows.reduce((sum, row) => row.price === null ? sum + row.quantity : sum, 0);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft.message);
      setFeedback(t.copied);
    } catch {
      messageField.current.focus();
      messageField.current.select();
      setFeedback(t.copyFallback);
    }
  }

  return <Dialog title={title} onClose={close} t={t} drawer={panel !== 'preview'}>
    {panel === 'favorites' && <div className="drawer-body">
      {savedRows.length ? <ul className="panel-list">{savedRows.map((product) => <li key={product.id}>
        <Photo src={product.images[0]} alt={shop.label(product.name)} />
        <Link to={'/products/' + product.slug} onClick={close}>{shop.label(product.name)}</Link>
        <button className="icon-button" type="button" onClick={() => shop.toggleFavorite(product.id)}
          aria-label={t.remove + ': ' + shop.label(product.name)}><Trash2 size={17} aria-hidden="true" /></button>
      </li>)}</ul> : <p className="empty-state">{t.favoriteEmpty}</p>}
    </div>}
    {panel === 'cart' && <div className="drawer-body">
      {rows.length ? <>
        <ul className="panel-list cart-list">{rows.map((row) => {
          const entry = { productId: row.product.id, variantId: row.variant?.id ?? null, quantity: row.quantity };
          return <li key={entryKey(entry)}>
            <Photo src={row.variant?.image ?? row.product.images[0]} alt={shop.label(row.product.name)} />
            <div className="cart-line">
              <Link to={'/products/' + row.product.slug} onClick={close}>{shop.label(row.product.name)}</Link>
              {row.variant && <p className="small muted">{variantLabel(row.product, row.variant, shop.language)}</p>}
              <div className="cart-price"><Quantity value={row.quantity} onChange={(quantity) => shop.changeCart({ ...entry, quantity })} t={t} />
                <strong>{row.price === null ? t.confirmPrice : <bdi>{shop.price(row.price * row.quantity)}</bdi>}</strong></div>
            </div>
            <button className="icon-button" type="button" onClick={() => shop.changeCart({ ...entry, quantity: 0 })}
              aria-label={t.remove + ': ' + shop.label(row.product.name)}><Trash2 size={17} aria-hidden="true" /></button>
          </li>;
        })}</ul>
        <button type="button" className="button secondary" onClick={shop.clearCart}>{t.clearCart}</button>
        <label className="note-label">{t.note}<textarea rows={3} maxLength={500} value={note} placeholder={t.noteHint}
          onChange={(event) => setNote(event.target.value)} /></label>
        <div className="drawer-summary">
          {known && <p><strong>{t.subtotal}</strong><bdi>{shop.price(shop.knownSubtotal)}</bdi></p>}
          {unknownCount > 0 && <p><span>{t.confirmPrice}</span><span>{unknownCount}</span></p>}
          <p className="small muted">{t.knownOnly}</p>
          {shop.currency === 'LBP' && <p className="small muted">{t.rate}</p>}
        </div>
        <button className="button primary full" type="button" onClick={() => shop.preview(rows, note)}><MessageCircle size={18} aria-hidden="true" />{t.submit}</button>
      </> : <div className="empty-state"><ShoppingCart size={30} aria-hidden="true" /><p>{t.cartEmpty}</p><button type="button" className="button secondary" onClick={close}>{t.close}</button></div>}
    </div>}
    {panel === 'preview' && <div className="drawer-body preview-body">
      {!draft.url && <p className="notice">{shop.demo ? t.demo : t.offline}</p>}
      <label className="note-label">{t.inquiryText}<textarea ref={messageField} value={draft.message} rows={8} readOnly /></label>
      <div className="preview-actions">
        <button type="button" className={'button ' + (draft.url ? 'secondary' : 'primary')} onClick={copy}><Clipboard size={16} aria-hidden="true" />{t.copy}</button>
        {draft.url && <a className="button primary" rel="noopener noreferrer" target="_blank" href={draft.url}><MessageCircle size={16} aria-hidden="true" />{t.send}</a>}
      </div>
      <p className="small muted" role="status">{feedback}</p>
    </div>}
  </Dialog>;
}
