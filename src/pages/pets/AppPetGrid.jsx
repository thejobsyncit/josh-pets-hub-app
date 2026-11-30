import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  MapPin,
  Phone,
  ShoppingCart,
  Heart,
  ShieldCheck,
  Syringe,
  PawPrint,
} from 'lucide-react';
import { getWishlistItemIdStr } from '../../store/slices/wishlistSlice.js';

// Round category photos (same files the website menu already uses)
const TYPES = [
  { id: 'all', label: 'All Pets', image: null },
  { id: 'dogs', label: 'Dogs', image: '/images/departments/dogs.png' },
  { id: 'cats', label: 'Cats', image: '/images/departments/cats.png' },
  { id: 'birds', label: 'Birds', image: '/images/departments/birds.png' },
  { id: 'fish', label: 'Fish', image: '/images/departments/fish.png' },
  { id: 'reptiles', label: 'Reptiles', image: '/images/departments/reptiles.png' },
  { id: 'small-pets', label: 'Small Pets', image: '/images/departments/small-pets.png' },
];

const norm = (v) => String(v || '').toLowerCase().replace(/_/g, '-').trim();
const idOf = (l) => String(l._id || l.id);
const photoOf = (l) =>
  (Array.isArray(l.images) && l.images[0]) ||
  l.image ||
  (Array.isArray(l.photos) && l.photos[0]) ||
  '';
const money = (n) => (Number(n) === 0 ? 'Free' : `₹${Number(n || 0).toLocaleString('en-IN')}`);

const Img = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={`${className} bg-slate-200 flex items-center justify-center text-slate-400`}>
        🐾
      </div>
    );
  }
  return (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />
  );
};

const hideScroll = { scrollbarWidth: 'none' };

// Fixed two-line title: inline styles so global heading styles cannot override them
const titleStyle = {
  fontSize: '13px',
  lineHeight: 1.3,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  maxHeight: '2.6em',
  minHeight: '2.6em',
};

const AppPetGrid = ({
  listings = [],
  loading = false,
  selectedPetType = 'all',
  onSelectType,
  searchQuery = '',
  onSearch,
  wishlistItems = [],
  onToggleWishlist,
  onChat,
  onBuy,
  onAddToCart,
  navigate,
}) => {
  // The server ignores the petType filter, so filter here as well
  const visible = useMemo(() => {
    const want = norm(selectedPetType);
    if (!want || want === 'all') return listings;
    return listings.filter((l) => norm(l.petType || l.pet_type) === want);
  }, [listings, selectedPetType]);

  return (
    <div>
      {/* Title */}
      <div className="flex items-baseline justify-between px-1">
        <h1 className="text-lg font-bold text-primary">Buy, Sell & Rehome</h1>
        {!loading && <span className="text-[11px] text-slate-500">{visible.length} pets</span>}
      </div>

      {/* Search */}
      <div className="relative mt-3">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search breed, title or city"
          value={searchQuery}
          onChange={(e) => onSearch && onSearch(e.target.value)}
          className="w-full pl-10 pr-9 py-2.5 rounded-full border border-slate-200 bg-white text-sm focus:outline-none focus:border-primary"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearch && onSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Round category photos (padding keeps the selected ring from being clipped) */}
      <div
        className="flex gap-4 overflow-x-auto mt-3 pt-2 pb-1 px-1 [&::-webkit-scrollbar]:hidden"
        style={hideScroll}
      >
        {TYPES.map((t) => {
          const active = norm(selectedPetType) === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectType && onSelectType(t.id)}
              className="flex flex-col items-center shrink-0 w-[64px] active:scale-95 transition-transform"
            >
              {t.image ? (
                <Img
                  src={t.image}
                  alt={t.label}
                  className={`w-14 h-14 rounded-full object-cover bg-white border ${
                    active ? 'border-primary ring-2 ring-primary' : 'border-slate-200'
                  }`}
                />
              ) : (
                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center bg-primary text-white border ${
                    active ? 'border-primary ring-2 ring-primary' : 'border-primary'
                  }`}
                >
                  <PawPrint size={22} />
                </div>
              )}
              <span
                className={`mt-1.5 text-[11px] text-center leading-tight ${
                  active ? 'font-bold text-primary' : 'font-medium text-slate-600'
                }`}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Listings */}
      <div className="mt-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="text-center py-12 text-sm text-slate-500">
            No pets found here yet. Try another category or search.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {visible.map((l) => {
              const id = idOf(l);
              const wished = wishlistItems.some((i) => getWishlistItemIdStr(i) === id);
              const soldOut = l.status === 'Sold Out' || l.quantity === 0;

              return (
                <div
                  key={id}
                  onClick={() => navigate && navigate(`/pets/${l._id || l.id}`)}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col active:scale-[0.99] transition-transform"
                >
                  {/* Photo */}
                  <div className="relative aspect-square bg-slate-100">
                    <Img src={photoOf(l)} alt={l.title} className="w-full h-full object-cover" />

                    {l.isVerified && (
                      <span className="absolute top-2 left-2 bg-green-600 text-white rounded-full p-1 shadow-sm">
                        <ShieldCheck size={12} />
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => onToggleWishlist && onToggleWishlist(e, l)}
                      aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 shadow-sm flex items-center justify-center"
                    >
                      <Heart
                        size={15}
                        className={wished ? 'fill-red-500 text-red-500' : 'text-slate-400'}
                      />
                    </button>

                    {!soldOut && (
                      <div className="absolute bottom-2 right-2 flex gap-1.5">
                        <a
                          href={`tel:${l.contactPhone || l.contact_phone || ''}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label="Call seller"
                          className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-primary"
                        >
                          <Phone size={15} />
                        </a>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart && onAddToCart(l);
                          }}
                          aria-label="Add to cart"
                          className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-primary"
                        >
                          <ShoppingCart size={15} />
                        </button>
                      </div>
                    )}

                    {soldOut && (
                      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                        <span className="bg-black text-white px-3 py-1 text-xs font-black tracking-widest uppercase -rotate-6">
                          Sold out
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-3 flex flex-col flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base font-bold text-primary">{money(l.price)}</span>
                      <span className="text-[11px] text-slate-500 shrink-0">{l.age}</span>
                    </div>

                    <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-wide text-accent">
                      {l.breed}
                    </p>

                    <h3 className="mt-1 font-semibold text-slate-900" style={titleStyle}>
                      {l.title}
                    </h3>

                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin size={11} className="shrink-0" />
                      <span className="truncate">{l.location}</span>
                    </div>

                    {l.vaccinationCertificate && (
                      <span className="mt-2 self-start inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 rounded px-1.5 py-0.5">
                        <Syringe size={10} /> Vaccinated
                      </span>
                    )}

                    {/* Actions */}
                    {!soldOut && (
                      <div
                        className="mt-auto pt-3 grid grid-cols-2 gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChat && onChat(l);
                          }}
                          className="h-10 rounded-xl bg-primary text-white text-xs font-bold"
                        >
                          Chat
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onBuy && onBuy(l);
                          }}
                          className="h-10 rounded-xl bg-[#ffd000] text-[#0F2E23] text-xs font-extrabold"
                        >
                          Buy now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AppPetGrid;