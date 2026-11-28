import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const ICONS = {
  home: (
    <>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </>
  ),
  pets: (
    <>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </>
  ),
  services: (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </>
  ),
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  profile: (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
};

const TABS = [
  { label: 'Home', to: '/', icon: 'home', match: ['/'], exact: true },
  { label: 'Buy/Sell', to: '/pets', icon: 'pets', match: ['/pets', '/adopt', '/breeding'] },
  {
    label: 'Services',
    to: '/services',
    icon: 'services',
    match: ['/services', '/grooming', '/hostel', '/walking', '/transport', '/training', '/insurance', '/veterinary', '/vet'],
  },
  { label: 'Chat', to: '/chat', icon: 'chat', match: ['/chat'] },
  { label: 'Profile', to: '/account', icon: 'profile', match: ['/account', '/login', '/wishlist'] },
];

const HIDDEN_ON = ['/checkout', '/login', '/signup', '/register', '/forgot-password'];

const AppTabBar = () => {
  const { pathname } = useLocation();
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  const isActive = (tab) =>
    tab.exact
      ? pathname === '/'
      : tab.match.some((p) => pathname === p || pathname.startsWith(p + '/'));

  return (
    <nav
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: 'flex',
        background: '#ffffff',
        borderTop: '1px solid #e5e7eb',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {TABS.map((tab) => {
        const active = isActive(tab);
        return (
          <Link
            key={tab.label}
            to={tab.to}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              minHeight: 56,
              fontSize: 11,
              color: active ? '#0F2E23' : '#9ca3af',
              fontWeight: active ? 600 : 400,
              textDecoration: 'none',
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={active ? 2.4 : 1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICONS[tab.icon]}
            </svg>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default AppTabBar;