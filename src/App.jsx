import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { Header, Footer } from './components/SiteLayout.jsx';
import { Missing } from './components/Common.jsx';
import InquiryPanels from './components/InquiryPanels.jsx';
import Catalog from './pages/Catalog.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import business from './data/business.json';
import brands from './data/brands.json';
import products from './data/products.json';
import settings from './data/settings.json';
import en from './locales/en.json';
import ar from './locales/ar.json';
import { catalogParams, formatPrice, translate } from './utils/catalog.js';
import { inquiryMessage, readPreferences, resolveEntry, restoreCart, restoreFavorites, savePreferences, subtotal, updateCart, whatsappLink } from './utils/inquiry.js';
import { storeStatus } from './utils/hours.js';
import { useReveal } from './hooks/useReveal.js';

function getInitialState() {
  const saved = readPreferences(business.id);
  return {
    language: ['en', 'ar'].includes(saved.language) ? saved.language : settings.defaultLanguage,
    currency: ['USD', 'LBP'].includes(saved.currency) ? saved.currency : settings.defaultCurrency,
    favorites: restoreFavorites(products, saved.favorites),
    cart: restoreCart(products, saved.cart),
  };
}

export default function App() {
  const [preferences, setPreferences] = useState(getInitialState);
  const [searchDraft, setSearchDraft] = useState(null);
  const [panel, setPanel] = useState(null);
  const [draft, setDraft] = useState(null);
  const [note, setNote] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [announcement, setAnnouncement] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const isCatalog = location.pathname === '/';
  const urlQuery = new URLSearchParams(location.search).get('q') ?? '';
  const query = searchDraft?.key === location.key ? searchDraft.value : urlQuery;
  const { language, currency, cart, favorites } = preferences;
  const t = language === 'ar' ? ar : en;
  const label = (value) => translate(value, language);
  const rows = cart.map((entry) => resolveEntry(products, entry)).filter(Boolean);
  const status = storeStatus(business.hours, business.timezone, now);

  useReveal(location.pathname + language);

  useEffect(() => {
    savePreferences(business.id, preferences);
  }, [preferences]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    const product = products.find(({ slug }) => location.pathname === '/products/' + slug);
    document.title = product ? translate(product.name, language) + ' | ' + translate(business.name, language) : translate(business.metadata.title, language);
    document.querySelector('meta[name="description"]').content = translate(product?.description ?? business.metadata.description, language);
  }, [language, location.pathname]);

  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    const position = navigationType === 'POP' ? positions.current.get(location.key) : location.state?.keepPosition;
    if (position !== undefined) {
      window.scrollTo({ top: position, behavior: 'instant' });
    } else if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } else if (navigationType !== 'POP' && location.state?.showResults) {
      const results = document.getElementById('results-title');
      results?.focus({ preventScroll: true });
      results?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    const remember = () => positions.current.set(location.key, window.scrollY);
    remember();
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [location, navigationType]);

  useEffect(() => {
    let timer;
    function refresh() {
      clearTimeout(timer);
      const date = new Date();
      setNow(date);
      timer = setTimeout(refresh, 60000 - (date.getTime() % 60000));
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);

  function preference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  function changeCart(entry, merge = false) {
    setPreferences((current) => ({ ...current, cart: updateCart(current.cart, entry, merge) }));
  }

  function browse(changes, showResults = false) {
    const params = catalogParams(isCatalog ? location.search : '', changes);
    if (!showResults && params.toString() === location.search.slice(1) && query === urlQuery) return;
    navigate({ pathname: '/', search: params.toString() }, {
      state: showResults ? { showResults } : { keepPosition: window.scrollY },
    });
  }

  const shop = {
    t, language, currency, favorites, products, demo: business.demo, features: settings.features,
    label, brandName: (id) => label(brands.find((brand) => brand.id === id)?.name),
    price: (amount, selected = currency) => formatPrice(amount, selected, language, settings.exchangeRate),
    setLanguage: (value) => preference('language', value),
    setCurrency: (value) => preference('currency', value),
    toggleFavorite: (id) => setPreferences((current) => ({
      ...current, favorites: current.favorites.includes(id)
        ? current.favorites.filter((item) => item !== id) : [...current.favorites, id],
    })),
    openPanel: setPanel, browse, changeCart,
    clearCart: () => preference('cart', []),
    cartCount: rows.reduce((sum, row) => sum + row.quantity, 0),
    knownSubtotal: subtotal(rows),
    add: (product, variant, quantity) => {
      changeCart({ productId: product.id, variantId: variant?.id ?? null, quantity }, true);
      setAnnouncement((number) => number + 1);
    },
    preview: (selected, customerNote = '') => {
      const message = inquiryMessage({ business, rows: selected, note: customerNote, language, currency, exchangeRate: settings.exchangeRate, text: t });
      setDraft({ message, url: whatsappLink(business, message) });
      setPanel('preview');
    },
  };

  return <>
    <a className="skip-link" href="#main">{t.skip}</a>
    <Header shop={shop} query={query} setQuery={(value) => setSearchDraft({ key: location.key, value })}
      submitSearch={() => browse({ q: query }, true)} status={status} />
    <main id="main" tabIndex={-1}>
      <div hidden={!isCatalog}><Catalog shop={shop} query={isCatalog ? query : ''} /></div>
      <Routes>
        <Route path="/" element={null} />
        <Route path="/products/:slug" element={<ProductDetails shop={shop} />} />
        <Route path="*" element={<Missing shop={shop} />} />
      </Routes>
    </main>
    <Footer shop={shop} status={status} />
    <p role="status" className="sr-only">{announcement > 0 && <span key={announcement}>{t.added}</span>}</p>
    {panel && <InquiryPanels panel={panel} shop={shop} close={() => setPanel(null)}
      rows={rows} draft={draft} note={note} setNote={setNote} />}
  </>;
}
