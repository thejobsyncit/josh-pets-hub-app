import React, { useState } from 'react';
import {
  Plus,
  PawPrint,
  MessageSquare,
  IndianRupee,
  Star,
  Wallet,
  Store,
  ShieldCheck,
  Clock,
  ChevronRight,
} from 'lucide-react';

// Each shortcut has its own colour so the screen is easy to scan
const TILES = [
  { tab: 'inventory', label: 'My pets', Icon: PawPrint, bg: 'bg-emerald-50', fg: 'text-emerald-600' },
  { tab: 'inquiries', label: 'Messages', Icon: MessageSquare, bg: 'bg-sky-50', fg: 'text-sky-600' },
  { tab: 'orders', label: 'Sales', Icon: IndianRupee, bg: 'bg-amber-50', fg: 'text-amber-600' },
  { tab: 'reviews', label: 'Reviews', Icon: Star, bg: 'bg-rose-50', fg: 'text-rose-500' },
  { tab: 'wallet', label: 'Wallet', Icon: Wallet, bg: 'bg-violet-50', fg: 'text-violet-600' },
  { tab: 'profile', label: 'Profile', Icon: Store, bg: 'bg-teal-50', fg: 'text-teal-600' },
];

// Shows the photo, or the first letter if the photo is missing or broken
const Avatar = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  const letter = String(name || 'S').charAt(0).toUpperCase();
  if (!src || failed) {
    return (
      <div className="w-14 h-14 rounded-2xl bg-[#ffd000] text-[#0F2E23] flex items-center justify-center text-2xl font-extrabold shrink-0 shadow-md">
        {letter}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className="w-14 h-14 rounded-2xl object-cover border-2 border-white/80 shadow-md shrink-0"
    />
  );
};

const HeroStat = ({ value, label }) => (
  <div className="px-1">
    <p className="text-xl font-extrabold leading-tight" style={{ color: '#ffd000' }}>
      {value}
    </p>
    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-100/80">
      {label}
    </p>
  </div>
);

const AppSellerHome = ({
  name = 'Seller',
  avatar = '',
  isVerified = false,
  subscription = null,
  pets = 0,
  sold = 0,
  earnings = 0,
  onOpenTab,
  onPost,
  onPlan,
}) => {
  const expiry = subscription?.expiryDate ? new Date(subscription.expiryDate) : null;
  const daysLeft = expiry
    ? Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;
  const planLabel =
    subscription?.planName ||
    (subscription?.planId
      ? subscription.planId.charAt(0).toUpperCase() + subscription.planId.slice(1)
      : 'Plan');

  return (
    <div className="space-y-4">
      {/* Green hero card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0F2E23] via-[#143d2f] to-[#0a2018] p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <Avatar src={avatar} name={name} />
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-bold truncate" style={{ color: '#ffffff' }}>
              {name}
            </h1>
            {isVerified ? (
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck size={13} /> Verified seller
              </span>
            ) : (
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                <Clock size={13} /> Verification pending
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-white/15 text-center">
          <HeroStat value={pets} label="Pets" />
          <HeroStat value={sold} label="Sold" />
          <HeroStat value={`₹${Number(earnings || 0).toLocaleString('en-IN')}`} label="Earned" />
        </div>

        <button
          type="button"
          onClick={onPlan}
          className="mt-4 w-full flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2.5 active:bg-white/20 transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-[13px] font-semibold truncate" style={{ color: '#ffffff' }}>
              {planLabel}
            </span>
            {daysLeft !== null && (
              <span className="text-[11px] text-emerald-200 shrink-0">· {daysLeft} days left</span>
            )}
          </span>
          <ChevronRight size={16} className="shrink-0 text-emerald-200" />
        </button>
      </div>

      {/* Main action */}
      <button
        type="button"
        onClick={onPost}
        className="w-full h-14 rounded-2xl bg-[#ffd000] text-[#0F2E23] text-sm font-extrabold uppercase tracking-wide flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition-transform"
      >
        <span className="w-7 h-7 rounded-full bg-[#0F2E23] text-[#ffd000] flex items-center justify-center">
          <Plus size={16} />
        </span>
        Post a pet
      </button>

      {/* Shortcuts */}
      <div className="grid grid-cols-3 gap-3">
        {TILES.map(({ tab, label, Icon, bg, fg }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onOpenTab && onOpenTab(tab)}
            className="flex flex-col items-center gap-2.5 py-4 rounded-2xl bg-white border border-slate-100 shadow-sm active:scale-95 transition-transform"
          >
            <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg} ${fg}`}>
              <Icon size={22} />
            </span>
            <span className="text-xs font-semibold text-slate-800 text-center leading-tight">
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AppSellerHome;
