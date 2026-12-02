import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  User, Calendar, ShoppingBag, Truck, Heart, HeartHandshake, ShieldCheck,
  ClipboardList, MapPin, LogOut, ChevronRight, Mail, Phone, MessageCircle
} from 'lucide-react';

/*
  AppDrawerAccount: account header + account menu for the side drawer, Android app only.
  Shown by Navbar.jsx when Capacitor.isNativePlatform() and the user is a signed-in customer.
  Each item opens /account?tab=<id>, which AccountDashboard.jsx already understands.
*/

const ITEMS = [
  { id: 'profile', label: 'Profile Details', Icon: User },
  { id: 'bookings', label: 'Service Bookings', Icon: Calendar },
  { id: 'orders', label: 'Order History', Icon: ShoppingBag },
  { id: 'transport-enquiries', label: 'Pet Relocation', Icon: Truck },
  { id: 'my-applications', label: 'My Adoption Enquiries', Icon: Heart },
  { id: 'mating-proposals', label: 'Mating Proposals', Icon: HeartHandshake },
  { id: 'adoption-listings', label: 'My Listed Pets', Icon: ShieldCheck },
  { id: 'prescriptions', label: 'Prescriptions', Icon: ClipboardList },
  { id: 'addresses', label: 'Address Book', Icon: MapPin },
];

export default function AppDrawerAccount({ user, onClose, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const currentTab = new URLSearchParams(location.search).get('tab') || 'profile';
  const onAccountPage = location.pathname === '/account';

  const go = (id) => {
    if (onClose) onClose();
    navigate(`/account?tab=${id}`);
  };

  const mobile = user?.mobile
    ? `${user.mobileCountryCode || '+91'} ${user.mobile}`
    : '';
  const whatsapp = user?.whatsapp
    ? `${user.whatsappCountryCode || '+91'} ${user.whatsapp}`
    : '';

  return (
    <div className="mb-5">
      {/* Account header */}
      <button
        type="button"
        onClick={() => go('profile')}
        className="w-full text-left p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 cursor-pointer"
      >
        <div className="w-12 h-12 rounded-full bg-[#D4AF37] text-[#0F2E23] flex items-center justify-center font-black text-lg uppercase shrink-0">
          {user?.name ? user.name.charAt(0) : 'U'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-white/60 normal-case">Welcome back,</p>
          <p className="text-base font-bold text-white truncate normal-case">{user?.name || 'Pet Parent'}</p>
          <span className="text-[9px] font-black uppercase tracking-widest text-[#D4AF37]">Pet Parent</span>
        </div>
        <ChevronRight size={16} className="text-white/40 shrink-0" />
      </button>

      {/* Contact details */}
      <div className="mt-2.5 px-1 space-y-1.5 text-[11px] text-white/70 normal-case">
        {user?.email && (
          <p className="flex items-center gap-2 min-w-0">
            <Mail size={12} className="shrink-0 text-white/40" />
            <span className="truncate">{user.email}</span>
          </p>
        )}
        {mobile && (
          <p className="flex items-center gap-2">
            <Phone size={12} className="shrink-0 text-white/40" />
            <span>{mobile}</span>
          </p>
        )}
        {whatsapp && (
          <p className="flex items-center gap-2">
            <MessageCircle size={12} className="shrink-0 text-emerald-300" />
            <span className="text-emerald-200">{whatsapp}</span>
          </p>
        )}
        {user?.location && (
          <p className="flex items-center gap-2 min-w-0">
            <MapPin size={12} className="shrink-0 text-white/40" />
            <span className="truncate">{user.location}</span>
          </p>
        )}
      </div>

      {/* Account menu */}
      <p className="mt-5 mb-1.5 px-1 text-[10px] font-black uppercase tracking-widest text-white/40">My Account</p>
      <div className="space-y-1">
        {ITEMS.map(({ id, label, Icon }) => {
          const active = onAccountPage && currentTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-left cursor-pointer border transition ${
                active
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#E8CD69]'
                  : 'border-transparent text-white/85 hover:bg-white/5'
              }`}
            >
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? 'bg-[#D4AF37]/25' : 'bg-white/10'}`}>
                <Icon size={16} />
              </span>
              <span className="flex-1 text-[13px] font-semibold normal-case tracking-normal">{label}</span>
              <ChevronRight size={14} className="opacity-40 shrink-0" />
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            if (onLogout) onLogout();
          }}
          className="mt-2 w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-left cursor-pointer border border-rose-400/40 bg-rose-600/20 text-rose-200"
        >
          <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-rose-600/30">
            <LogOut size={16} />
          </span>
          <span className="flex-1 text-[13px] font-bold normal-case tracking-normal">Log Out</span>
        </button>
      </div>

      <p className="mt-5 px-1 text-[10px] font-black uppercase tracking-widest text-white/40">Explore</p>
    </div>
  );
}
