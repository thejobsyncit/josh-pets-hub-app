// apply-profile-edits.cjs
// Applies the app-only account/profile edits to AccountDashboard.jsx and Navbar.jsx.
// Safe: it checks every edit first, writes nothing if any check fails, and saves *.before-profile.bak copies.
const fs = require('fs');
const path = require('path');

function findFile(dir, name, found = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) findFile(p, name, found);
    else if (e.name === name) found.push(p);
  }
  return found;
}

function stop(msg) {
  console.error('\nSTOP: ' + msg + '\nNothing was changed.\n');
  process.exit(1);
}

const src = path.join(process.cwd(), 'src');
if (!fs.existsSync(src)) stop('Run this from the project root (the folder that contains "src").');

const accountFiles = findFile(src, 'AccountDashboard.jsx');
const navbarFiles = findFile(src, 'Navbar.jsx');
if (accountFiles.length !== 1) stop('Expected exactly 1 AccountDashboard.jsx, found ' + accountFiles.length + '.');
if (navbarFiles.length !== 1) stop('Expected exactly 1 Navbar.jsx, found ' + navbarFiles.length + '.');
const accountFile = accountFiles[0];
const navbarFile = navbarFiles[0];

const drawerFile = path.join(src, 'components', 'layout', 'AppDrawerAccount.jsx');
if (!fs.existsSync(drawerFile)) stop('Save AppDrawerAccount.jsx as src/components/layout/AppDrawerAccount.jsx first.');

let rel = path.relative(path.dirname(navbarFile), drawerFile).split(path.sep).join('/');
if (!rel.startsWith('.')) rel = './' + rel;

const ACCOUNT_EDITS = [
    ["import Capacitor",
      "import React, { useEffect, useState, useMemo, useRef } from 'react';",
      "import React, { useEffect, useState, useMemo, useRef } from 'react';\nimport { Capacitor } from '@capacitor/core';"],
    ["isApp + password toggle state",
      "const AccountDashboard = () => {",
      "const AccountDashboard = () => {\n  const isApp = Capacitor.isNativePlatform();\n  const [showPasswordFields, setShowPasswordFields] = useState(false);"],
    ["page wrapper + touch-friendly inputs",
      "<div className=\"max-w-7xl mx-auto px-4 md:px-8 py-10\">",
      "<div className={isApp ? 'jph-acct max-w-7xl mx-auto px-3 py-3' : 'max-w-7xl mx-auto px-4 md:px-8 py-10'}>\n      {isApp && (\n        <style>{`\n          .jph-acct input:not([type=\"checkbox\"]):not([type=\"radio\"]),\n          .jph-acct select,\n          .jph-acct textarea { font-size: 16px; min-height: 46px; border-radius: 12px; }\n          .jph-acct textarea { min-height: 84px; }\n        `}</style>\n      )}"],
    ["hide Welcome Back header in app",
      "<div className=\"flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-beige pb-6 mb-8\">",
      "<div className={`${isApp ? 'hidden' : 'flex flex-col sm:flex-row sm:items-center sm:justify-between'} gap-4 border-b border-beige pb-6 mb-8`}>"],
    ["hide sidebar menu in app",
      "<aside className=\"lg:col-span-3 bg-white border border-beige p-6 space-y-2 shadow-sm rounded-xl\">",
      "<aside className={`${isApp ? 'hidden' : ''} lg:col-span-3 bg-white border border-beige p-6 space-y-2 shadow-sm rounded-xl`}>"],
    ["profile hero card",
      "<div id=\"section-profile\" className=\"space-y-6 scroll-mt-24\">",
      "<div id=\"section-profile\" className=\"space-y-6 scroll-mt-24\">\n              {isApp && (\n                <div className=\"flex items-center gap-3.5 p-4 rounded-2xl bg-[#0F2E23] text-white border border-[#D4AF37]/40 shadow-sm\">\n                  <div className=\"w-14 h-14 rounded-full bg-[#D4AF37] text-[#0F2E23] flex items-center justify-center font-black text-xl uppercase shrink-0\">\n                    {user.name ? user.name.charAt(0) : 'U'}\n                  </div>\n                  <div className=\"min-w-0 flex-1\">\n                    <p className=\"font-serif text-lg font-bold truncate\">{user.name}</p>\n                    <span className=\"inline-block mt-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#D4AF37]/20 text-[#E8CD69] border border-[#D4AF37]/40\">\n                      {isVipMember ? 'VIP Passholder' : isStandardMember ? 'Standard Passholder' : 'Pet Parent'}\n                    </span>\n                  </div>\n                </div>\n              )}"],
    ["collapsible change-password",
      "<div className=\"pt-4 border-t border-beige/80 space-y-3\">",
      "{isApp && (\n                  <button\n                    type=\"button\"\n                    onClick={() => setShowPasswordFields(!showPasswordFields)}\n                    className=\"w-full flex items-center justify-between px-4 py-3.5 rounded-xl border border-beige bg-white text-xs font-bold uppercase tracking-wider text-primary cursor-pointer\"\n                  >\n                    <span className=\"flex items-center gap-2\"><KeyRound size={16} /> Change Password</span>\n                    <ChevronRight size={16} className={`transition-transform ${showPasswordFields ? 'rotate-90' : ''}`} />\n                  </button>\n                )}\n                <div className={`pt-4 border-t border-beige/80 space-y-3 ${isApp && !showPasswordFields ? 'hidden' : ''}`}>"],
    ["full-width update button",
      "className=\"btn-premium py-2 text-xs flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed\"",
      "className={`btn-premium text-xs flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${isApp ? 'w-full py-3.5 rounded-xl' : 'py-2'}`}"],
    ["short order id (no overlap)",
      "<p className=\"font-bold text-primary font-mono\">{orderId}</p>",
      "<p className=\"font-bold text-primary font-mono break-all\">{isApp ? `#${String(orderId).slice(-8).toUpperCase()}` : orderId}</p>"],
  ];

const NAVBAR_EDITS = [
    ["import drawer component",
      "import { apiRequest } from '../../services/api.js';",
      "import { apiRequest } from '../../services/api.js';\nimport AppDrawerAccount from '__IMPORT_PATH__';"],
    ["account section in drawer",
      "{/* Mobile links list */}",
      "{isApp && isAuthenticated && user?.role !== 'SERVICE_PROVIDER' && (\n                <AppDrawerAccount\n                  user={user}\n                  onClose={() => setIsMobileMenuOpen(false)}\n                  onLogout={handleLogoutClick}\n                />\n              )}\n\n              {/* Mobile links list */}"],
    ["hide old footer for signed-in customers in app",
      "<div className=\"pt-6 border-t border-white/10\">",
      "<div className={`pt-6 border-t border-white/10 ${isApp && isAuthenticated && user?.role !== 'SERVICE_PROVIDER' ? 'hidden' : ''}`}>"],
  ];

function apply(file, edits, label) {
  let s = fs.readFileSync(file, 'utf8');
  for (const [name, find, rep] of edits) {
    const n = s.split(find).length - 1;
    if (n !== 1) {
      stop('In ' + label + ', the edit "' + name + '" found its target ' + n + ' time(s); it needs exactly 1.' +
        (n === 0 ? ' If you already ran this script, the edit is already in.' : ''));
    }
    s = s.replace(find, () => rep.split('__IMPORT_PATH__').join(rel));
  }
  return s;
}

const newAccount = apply(accountFile, ACCOUNT_EDITS, 'AccountDashboard.jsx');
const newNavbar = apply(navbarFile, NAVBAR_EDITS, 'Navbar.jsx');

fs.copyFileSync(accountFile, accountFile + '.before-profile.bak');
fs.copyFileSync(navbarFile, navbarFile + '.before-profile.bak');
fs.writeFileSync(accountFile, newAccount, 'utf8');
fs.writeFileSync(navbarFile, newNavbar, 'utf8');

console.log('Done.');
console.log('  edited: ' + path.relative(process.cwd(), accountFile) + ' (' + ACCOUNT_EDITS.length + ' edits)');
console.log('  edited: ' + path.relative(process.cwd(), navbarFile) + ' (' + NAVBAR_EDITS.length + ' edits)');
console.log('  backups saved next to each file as *.before-profile.bak (delete them before you commit)');
