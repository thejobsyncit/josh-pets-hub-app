import React, { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  ShieldCheck,
  Syringe,
  Phone,
  MessageSquare,
  ShoppingCart,
  FileText,
  Eye,
  Info,
} from 'lucide-react';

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
    <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />
  );
};

const hideScroll = { scrollbarWidth: 'none' };

const Fact = ({ label, value }) => (
  <div className="rounded-xl bg-white border border-slate-100 p-3">
    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-0.5 text-sm font-bold text-primary capitalize truncate">{value}</p>
  </div>
);

const AppPetDetail = ({
  pet,
  isSoldOut = false,
  ownerName = 'Seller',
  contactPhone = '',
  hasVaccination = false,
  isImageCert = false,
  isWishlisted = false,
  similarPets = [],
  onBack,
  onShare,
  onToggleWishlist,
  onChat,
  onBuy,
  onAddToCart,
  onViewCert,
  navigate,
}) => {
  const [idx, setIdx] = useState(0);

  const photos =
    Array.isArray(pet.images) && pet.images.length
      ? pet.images
      : pet.image
      ? [pet.image]
      : Array.isArray(pet.photos)
      ? pet.photos
      : [];

  return (
    <div className="bg-[#FAFBF9]">
      {/* Photo gallery (swipe sideways) */}
      <div className="relative">
        <div
          className="flex overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
          style={hideScroll}
          onScroll={(e) => {
            const w = e.currentTarget.clientWidth || 1;
            setIdx(Math.round(e.currentTarget.scrollLeft / w));
          }}
        >
          {(photos.length ? photos : ['']).map((src, i) => (
            <div key={i} className="snap-center shrink-0 w-full aspect-[4/3] bg-slate-100">
              <Img src={src} alt={pet.title} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/95 shadow-md flex items-center justify-center text-primary"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            type="button"
            onClick={onShare}
            aria-label="Share"
            className="w-9 h-9 rounded-full bg-white/95 shadow-md flex items-center justify-center text-primary"
          >
            <Share2 size={16} />
          </button>
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="w-9 h-9 rounded-full bg-white/95 shadow-md flex items-center justify-center"
          >
            <Heart size={16} className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-500'} />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {pet.isVerified && (
            <span className="inline-flex items-center gap-1 bg-green-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
              <ShieldCheck size={11} /> Verified
            </span>
          )}
          {hasVaccination && (
            <span className="inline-flex items-center gap-1 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
              <Syringe size={11} /> Vaccinated
            </span>
          )}
        </div>

        {photos.length > 1 && (
          <span className="absolute bottom-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            {Math.min(idx + 1, photos.length)} / {photos.length}
          </span>
        )}
      </div>

      <div className="px-4 pt-4 pb-6 space-y-5">
        {/* Price and title */}
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-2xl font-extrabold text-primary">{money(pet.price)}</span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                isSoldOut ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {isSoldOut ? 'Sold out' : `${pet.quantity || 1} available`}
            </span>
          </div>
          <h1 className="mt-2 text-lg font-bold text-slate-900 leading-snug">{pet.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={12} /> {pet.location || 'India'}
          </p>
        </div>

        {/* Quick facts */}
        <div className="grid grid-cols-2 gap-2.5">
          <Fact label="Category" value={pet.petType || 'Pet'} />
          <Fact label="Breed" value={pet.breed || 'Purebred'} />
          <Fact label="Age" value={pet.age || 'Juvenile'} />
          <Fact label="Stock" value={`${pet.quantity || 1} unit${(pet.quantity || 1) === 1 ? '' : 's'}`} />
        </div>

        {/* Seller */}
        <div className="flex items-center gap-3 rounded-2xl bg-white border border-slate-100 p-3">
          <div className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center font-bold uppercase shrink-0">
            {String(ownerName || 'S').charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-bold text-primary truncate">
              <span className="truncate">{ownerName}</span>
              {pet.isVerified && <ShieldCheck size={14} className="text-emerald-600 shrink-0" />}
            </p>
            <p className="text-[11px] text-slate-500">
              {pet.isVerified ? 'Verified seller' : 'Seller'} · {pet.location || 'India'}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h2 className="text-sm font-bold text-primary uppercase tracking-wide">About this pet</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {pet.description || 'No description provided by the seller.'}
          </p>
        </div>

        {/* Vaccination */}
        <div className="rounded-2xl bg-white border border-slate-100 p-3.5">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                hasVaccination ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {hasVaccination ? <FileText size={20} /> : <Info size={20} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">Vaccination record</p>
              <p className="mt-0.5 text-xs text-slate-500 break-words">
                {hasVaccination
                  ? isImageCert
                    ? 'The seller has uploaded a vaccination certificate.'
                    : String(pet.vaccinationCertificate)
                  : 'No certificate uploaded yet. Ask the seller in chat to share it.'}
              </p>
            </div>
          </div>
          {hasVaccination && isImageCert && (
            <button
              type="button"
              onClick={onViewCert}
              className="mt-3 w-full h-10 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Eye size={14} /> View certificate
            </button>
          )}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Always meet the seller or ask for a live video before paying. Check the pet's health and
          papers in person.
        </p>

        {/* Similar pets */}
        {similarPets.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-primary uppercase tracking-wide mb-3">
              Similar pets
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden" style={hideScroll}>
              {similarPets.map((item) => (
                <button
                  key={item._id || item.id}
                  type="button"
                  onClick={() => navigate && navigate(`/pets/${item._id || item.id}`)}
                  className="shrink-0 w-40 text-left rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden"
                >
                  <div className="relative aspect-square bg-slate-100">
                    <Img
                      src={(Array.isArray(item.images) && item.images[0]) || item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {money(item.price)}
                    </span>
                  </div>
                  <div className="p-2">
                    <p className="text-[10px] font-bold uppercase text-accent truncate">{item.breed}</p>
                    <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.location}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky action bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-3 pt-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        style={{ paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 10px)' }}
      >
        {isSoldOut ? (
          <div className="h-11 rounded-xl bg-slate-100 text-slate-500 text-sm font-bold flex items-center justify-center">
            This pet is sold out
          </div>
        ) : (
          <div className="grid grid-cols-[44px_44px_1fr_1fr] gap-2">
            <a
              href={`tel:${contactPhone}`}
              aria-label="Call seller"
              className="h-11 rounded-xl border border-slate-200 text-primary flex items-center justify-center"
            >
              <Phone size={17} />
            </a>
            <button
              type="button"
              onClick={onChat}
              aria-label="Chat with seller"
              className="h-11 rounded-xl border border-slate-200 text-primary flex items-center justify-center"
            >
              <MessageSquare size={17} />
            </button>
            <button
              type="button"
              onClick={onAddToCart}
              className="h-11 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <ShoppingCart size={14} /> Add to cart
            </button>
            <button
              type="button"
              onClick={onBuy}
              className="h-11 rounded-xl bg-[#ffd000] text-[#0F2E23] text-xs font-extrabold"
            >
              Buy now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppPetDetail;
