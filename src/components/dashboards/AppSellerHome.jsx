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
  Camera,
  LogOut,
} from 'lucide-react';

// Plan length in days, used for the progress bar
const PLAN_DAYS = { monthly: 30, quarterly: 90, yearly: 365 };

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

// Photo, or the first letter if the photo is missing or broken
const Avatar = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  const letter = String(name || 'S').charAt(0).toUpperCase();
  if (!src || failed) {
    return (
      <div className="w-14 h-14 rounded-full bg-[#ffd000] text-[#0F2E23] flex items-center justify-center text-2xl font-extrabold shrink-0 ring-4 ring-white/20">
        {letter}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className="w-14 h-14 rounded-full object-cover ring-4 ring-white/20 shrink-0"
    />
  );
};

const Stat = ({ value, label }) => (
  <div className="flex-1 text-center">
    <p className="text-xl font-extrabold text-[#0F2E23] leading-tight">{value}</p>
    <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{label}</p>
  </div>
);

const SmallTile = ({ tab, label, hint, Icon, bg, fg, onOpenTab }) => (
  <button
    type="button"
    onClick={() => onOpenTab && onOpenTab(tab)}
    className="text-left rounded-3xl bg-white border border-slate-100 p-4 shadow-sm active:scale-[0.97] transition-transform"
  >
    <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${bg} ${fg}`}>
      <Icon size={22} />
    </span>
    <p className="mt-3 text-sm font-extrabold text-[#0F2E23]">{label}</p>
    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{hint}</p>
  </button>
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
  onLogout,
}) => {
  const expiry = subscription?.expiryDate ? new Date(subscription.expiryDate) : null;
  const daysLeft = expiry
    ? Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;
  const totalDays = PLAN_DAYS[subscription?.planId] || 90;
  const pct = daysLeft === null ? 0 : Math.min(100, Math.round((daysLeft / totalDays) * 100));
  const planLabel =
    subscription?.planName ||
    (subscription?.planId
      ? subscription.planId.charAt(0).toUpperCase() + subscription.planId.slice(1) + ' plan'
      : 'Seller plan');

  return (
    <div className="-mx-3 -mt-3 pb-6">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0F2E23] via-[#143d2f] to-[#0a2018] px-5 pt-6 pb-16 rounded-b-[2rem]">
        <PawPrint size={150} className="absolute -right-8 -top-6 text-white/5 rotate-12" aria-hidden="true" />
        <div className="relative flex items-center gap-3">
          <Avatar src={avatar} name={name} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-emerald-200/90">{getGreeting()}</p>
            <h1 className="text-lg font-extrabold truncate" style={{ color: '#ffffff' }}>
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
      </div>

      <div className="px-3 space-y-4">
        {/* Stats card overlapping the hero */}
        <div className="-mt-10 relative rounded-3xl bg-white shadow-lg border border-slate-100 py-4 flex divide-x divide-slate-100">
          <Stat value={pets} label="Pets listed" />
          <Stat value={sold} label="Sold" />
          <Stat value={`₹${Number(earnings || 0).toLocaleString('en-IN')}`} label="Earned" />
        </div>

        {/* Main action */}
        <button
          type="button"
          onClick={onPost}
          className="w-full rounded-3xl bg-[#ffd000] text-[#0F2E23] p-4 flex items-center gap-3 shadow-md active:scale-[0.98] transition-transform text-left"
        >
          <span className="w-12 h-12 rounded-2xl bg-[#0F2E23] text-[#ffd000] flex items-center justify-center shrink-0">
            <Camera size={22} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-base font-extrabold">Post a pet</span>
            <span className="block text-xs font-medium text-[#0F2E23]/70">Add photos and sell faster</span>
          </span>
          <span className="w-9 h-9 rounded-full bg-[#0F2E23]/10 flex items-center justify-center shrink-0">
            <Plus size={20} />
          </span>
        </button>

        {/* My pets (wide) */}
        <button
          type="button"
          onClick={() => onOpenTab && onOpenTab('inventory')}
          className="w-full rounded-3xl bg-white border border-slate-100 p-4 shadow-sm flex items-center gap-3 text-left active:scale-[0.98] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <PawPrint size={24} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-extrabold text-[#0F2E23]">My pets</span>
            <span className="block text-xs text-slate-500">
              {pets > 0 ? `${pets} listed. Edit, update stock, mark sold` : 'No pets yet. Post your first one'}
            </span>
          </span>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* Grid */}
        <div className="grid grid-cols-2 gap-3">
          <SmallTile tab="inquiries" label="Messages" hint="Reply to buyers" Icon={MessageSquare} bg="bg-sky-50" fg="text-sky-600" onOpenTab={onOpenTab} />
          <SmallTile tab="orders" label="Sales" hint="Your sold pets" Icon={IndianRupee} bg="bg-amber-50" fg="text-amber-600" onOpenTab={onOpenTab} />
          <SmallTile tab="reviews" label="Reviews" hint="What buyers say" Icon={Star} bg="bg-rose-50" fg="text-rose-500" onOpenTab={onOpenTab} />
          <SmallTile tab="wallet" label="Wallet" hint="Balance and payouts" Icon={Wallet} bg="bg-violet-50" fg="text-violet-600" onOpenTab={onOpenTab} />
        </div>

        {/* Plan */}
        <button
          type="button"
          onClick={onPlan}
          className="w-full rounded-3xl bg-white border border-slate-100 p-4 shadow-sm text-left active:scale-[0.98] transition-transform"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-[#0F2E23] truncate">{planLabel}</span>
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
              {daysLeft !== null ? `${daysLeft} days left` : 'View plan'}
              <ChevronRight size={16} />
            </span>
          </span>
          {daysLeft !== null && (
            <span className="block mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
              <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
            </span>
          )}
        </button>

        {/* Profile + logout */}
        <button
          type="button"
          onClick={() => onOpenTab && onOpenTab('profile')}
          className="w-full rounded-3xl bg-white border border-slate-100 p-4 shadow-sm flex items-center gap-3 text-left active:scale-[0.98] transition-transform"
        >
          <span className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Store size={22} />
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-extrabold text-[#0F2E23]">Shop profile</span>
            <span className="block text-xs text-slate-500">Name, address and documents</span>
          </span>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="mx-auto flex items-center gap-2 py-3 text-sm font-bold text-rose-600"
          >
            <LogOut size={16} /> Log out
          </button>
        )}
      </div>
    </div>
  );
};

export default AppSellerHome;