import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, BadgeCheck } from 'lucide-react';
import { apiRequest } from '../services/api.js';

// ---------- Edit these lists to change what the home page shows ----------
const SHOW_SERVICES = true;

const CATEGORIES = [
  { label: 'Dogs', to: '/dogs', image: '/images/departments/dogs.png' },
  { label: 'Cats', to: '/shop?category=cats', image: '/images/departments/cats.png' },
  { label: 'Birds', to: '/birds', image: '/images/departments/birds.png' },
  { label: 'Reptiles', to: '/reptiles', image: '/images/departments/reptiles.png' },
  { label: 'Aquatics', to: '/fish', image: '/images/departments/fish.png' },
  { label: 'Pharmacy', to: '/pharmacy', image: '/images/services/veterinary.png' },
];

const SERVICES = [
  { label: 'Adoption', to: '/adopt', image: '/images/services/adoption.png' },
  { label: 'Hostel', to: '/hostel', image: '/images/services/hostel.png' },
  { label: 'Grooming', to: '/grooming', image: '/images/services/grooming.png' },
  { label: 'Walking', to: '/walking', image: '/images/services/walking.png' },
  { label: 'Transport', to: '/transport', image: '/images/services/transport.png' },
  { label: 'Training', to: '/training', image: '/images/services/training.png' },
  { label: 'Insurance', to: '/insurance', image: '/images/services/insurance.png' },
  { label: 'Breeding', to: '/breeding', image: '/images/services/breeding.png' },
  { label: 'Vet', to: '/veterinary', image: '/images/services/veterinary.png' },
];

const BANNERS = [
  {
    eyebrow: 'Premium pet care',
    title: 'Better care for every companion.',
    sub: '15% off your first order',
    cta: 'Shop Now',
    to: '/shop',
    image: '/images/departments/dogs.png',
    keyWhite: true,
  },
  {
    eyebrow: 'Pet services',
    title: 'Everything your pet needs.',
    sub: 'Grooming, hostel, vet and more',
    cta: 'Explore',
    to: '/services',
    image: '/images/services/grooming.png',
  },
  {
    eyebrow: 'Find a friend',
    title: 'Adopt, buy or sell pets.',
    sub: 'Listings, adoption and breeding',
    cta: 'Browse Pets',
    to: '/pets',
    image: '/images/services/adoption.png',
  },
];

const TABS = [
  { key: 'dogs', label: 'Dogs', match: ['dog'] },
  { key: 'cats', label: 'Cats', match: ['cat'] },
  { key: 'birds', label: 'Birds', match: ['bird'] },
  { key: 'fish', label: 'Fish', match: ['fish', 'aquat'] },
];

// ---------- Helpers ----------
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const imgOf = (x) => (typeof x === 'string' ? x : (x && (x.url || x.src)) || '');

const normalize = (p, i) => {
  const price = Number(p.price ?? p.salePrice ?? p.sellingPrice ?? 0);
  const mrp = Number(p.originalPrice ?? p.mrp ?? p.comparePrice ?? p.compareAtPrice ?? 0);
  const cat = [p.category?.name ?? p.category, p.petType, p.department, p.categorySlug]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  const pct = mrp > price && price > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return {
    id: p._id || p.id || p.slug || i,
    slug: p.slug || p._id || p.id,
    name: p.name || p.title || 'Product',
    brand: p.brand?.name ?? p.brand ?? '',
    price,
    mrp,
    cat,
    image: imgOf(p.image) || imgOf(p.images?.[0]) || imgOf(p.imageUrl) || imgOf(p.thumbnail),
    badge:
      p.badge ||
      (p.isBestSeller || p.isBestseller || p.bestseller
        ? 'BESTSELLER'
        : pct >= 5
        ? `SAVE ${pct}%`
        : 'POPULAR'),
  };
};

const Img = ({ src, alt, className, style }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={`${className} bg-slate-200 flex items-center justify-center text-slate-400`}>
        🐾
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
};

const hideScroll = { scrollbarWidth: 'none' };
const scrollRow = 'flex gap-4 overflow-x-auto px-4 [&::-webkit-scrollbar]:hidden';

const RoundRow = ({ items }) => (
  <div className={scrollRow} style={hideScroll}>
    {items.map((c) => (
      <Link
        key={c.label}
        to={c.to}
        className="flex flex-col items-center shrink-0 w-[68px] active:scale-95 transition-transform"
      >
        <Img
          src={c.image}
          alt={c.label}
          className="w-16 h-16 rounded-full object-cover border border-slate-200 bg-white"
        />
        <span className="mt-1.5 text-[11px] font-semibold text-slate-700 text-center leading-tight">
          {c.label}
        </span>
      </Link>
    ))}
  </div>
);

const SectionHead = ({ title, to }) => (
  <div className="flex items-center justify-between px-4 mb-3">
    <h2 className="text-lg font-bold text-primary">{title}</h2>
    {to && (
      <Link to={to} className="text-xs font-semibold text-primary/70">
        View all →
      </Link>
    )}
  </div>
);

const ProductCard = ({ p }) => (
  <Link
    to={`/product/${p.slug}`}
    className="block bg-white rounded-2xl border border-slate-100 p-2.5 shadow-sm active:scale-[0.98] transition-transform"
  >
    <div className="px-1 pb-2">
      <span className="text-[10px] font-extrabold tracking-wide text-primary/80">{p.badge}</span>
    </div>
    <div className="aspect-square rounded-xl overflow-hidden bg-slate-100">
      <Img src={p.image} alt={p.name} className="w-full h-full object-cover" />
    </div>
    <p className="mt-2 text-[10px] uppercase tracking-wider text-slate-500 truncate">{p.brand}</p>
    <p className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug min-h-[2.5rem]">
      {p.name}
    </p>
    <div className="mt-1 flex items-baseline gap-1.5">
      <span className="text-base font-bold text-primary">{money(p.price)}</span>
      {p.mrp > p.price && (
        <span className="text-[11px] text-slate-400 line-through">{money(p.mrp)}</span>
      )}
    </div>
    <span className="mt-2 block w-full text-center py-2 rounded-lg bg-primary text-white text-xs font-bold">
      View product
    </span>
  </Link>
);

// ---------- Page ----------
const AppHome = () => {
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState('dogs');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % BANNERS.length), 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiRequest('/products?isFeatured=true&limit=30');
        const list =
          res?.products || res?.data?.products || res?.data || (Array.isArray(res) ? res : []);
        if (alive) setProducts(Array.isArray(list) ? list : []);
      } catch (_) {
        if (alive) setProducts([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const shown = useMemo(() => {
    const keys = TABS.find((t) => t.key === tab)?.match || [];
    return products
      .map(normalize)
      .filter((p) => keys.some((k) => p.cat.includes(k)))
      .slice(0, 6);
  }, [products, tab]);

  const banner = BANNERS[slide] || BANNERS[0];

  return (
    <div className="pb-8">
      {/* Filter that makes white pixels transparent (used by the first banner image) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="keyOutWhite" colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -4 -4 -4 0 11.4"
              result="keyed"
            />
            <feComposite in="keyed" in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      </svg>

      {/* Banner */}
      <Link
        to={banner.to}
        className="mx-4 mt-4 flex h-44 rounded-2xl overflow-hidden bg-[#254B3E] text-white"
      >
        <div className="w-1/2 p-4 flex flex-col justify-center">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
            {banner.eyebrow}
          </p>
          <h2 className="mt-1 text-base font-bold leading-snug text-white">{banner.title}</h2>
          <p className="mt-1 text-[11px] text-white/80">{banner.sub}</p>
          <span className="mt-3 self-start bg-[#D4AF37] text-[#0F241C] text-xs font-bold px-3 py-2 rounded-lg">
            {banner.cta} →
          </span>
        </div>
        <div className="w-1/2">
          <Img
            src={banner.image}
            alt={banner.title}
            className="w-full h-full object-cover"
            style={banner.keyWhite ? { filter: 'url(#keyOutWhite)' } : undefined}
          />
        </div>
      </Link>
      <div className="flex justify-center gap-1.5 mt-2">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Banner ${i + 1}`}
            onClick={() => setSlide(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === slide ? 'w-5 bg-primary' : 'w-1.5 bg-slate-300'
            }`}
          />
        ))}
      </div>

      {/* Trust strip */}
      <div className="grid grid-cols-3 mx-4 mt-4 pb-4 border-b border-slate-200 text-center">
        {[
          { Icon: Truck, label: 'Free shipping ₹999+' },
          { Icon: ShieldCheck, label: 'Quality care' },
          { Icon: BadgeCheck, label: 'Premium brands' },
        ].map(({ Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-1 text-slate-700">
            <Icon size={20} className="text-primary" />
            <span className="text-[11px] font-medium">{label}</span>
          </div>
        ))}
      </div>

      {/* Services */}
      {SHOW_SERVICES && (
        <section className="mt-6">
          <SectionHead title="Our Services" to="/services" />
          <RoundRow items={SERVICES} />
        </section>
      )}

      {/* Pet Parent Favourites */}
      <section className="mt-6">
        <SectionHead title="Pet Parent Favourites" to="/shop" />
        <div
          className="flex gap-2 px-4 mb-3 overflow-x-auto [&::-webkit-scrollbar]:hidden"
          style={hideScroll}
        >
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border ${
                tab === t.key
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 px-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <p className="px-4 text-sm text-slate-500">No products to show here yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 px-4">
            {shown.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>

      {/* Shop by Department */}
      <section className="mt-8">
        <SectionHead title="Shop by Department" to="/shop" />
        <div className="grid grid-cols-3 gap-3 px-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.label}
              to={c.to}
              className="rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm active:scale-95 transition-transform"
            >
              <Img src={c.image} alt={c.label} className="w-full aspect-square object-cover" />
              <p className="text-center text-xs font-semibold text-slate-800 py-2">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AppHome;
