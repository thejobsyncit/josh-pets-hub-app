// Applies the app-only edits to ProductSellerDashboard.jsx.
// Run from the project root:  node patch-product-dashboard.cjs
// It checks every edit first. If any text is not found exactly once, it changes nothing.
const fs = require('fs');

const file = 'src/pages/dashboards/providers/ProductSellerDashboard.jsx';
if (!fs.existsSync(file)) {
  console.error('File not found: ' + file + '  (run this from the project root)');
  process.exit(1);
}

let src = fs.readFileSync(file, 'utf8');
const edits = [];
const edit = (name, find, replace) => edits.push({ name, find, replace });

edit(
  '1 imports',
  `import { updateProfile } from '../../../store/slices/authSlice.js';`,
  `import { updateProfile, logout } from '../../../store/slices/authSlice.js';
import { Capacitor } from '@capacitor/core';
import AppProductSellerHome from '../../../components/dashboards/AppProductSellerHome.jsx';
import { AppProductList, AppLowStockList } from '../../../components/dashboards/AppProductList.jsx';`
);

edit(
  '2 isApp and default tab',
  `const activeTabParam = searchParams.get('tab') || safeGetItem('productSellerDashboardTab') || 'profile';`,
  `const isApp = Capacitor.isNativePlatform();
  const activeTabParam = searchParams.get('tab') || (isApp ? 'home' : (safeGetItem('productSellerDashboardTab') || 'profile'));`
);

edit(
  '3 follow back button',
  `const [activeTab, setActiveTab] = useState(activeTabParam);`,
  `const [activeTab, setActiveTab] = useState(activeTabParam);

  useEffect(() => {
    if (isApp) setActiveTab(activeTabParam);
  }, [isApp, activeTabParam]);`
);

edit(
  '4 no demo products in app',
  `return DEFAULT_SELLER_ITEMS;`,
  `return Capacitor.isNativePlatform() ? [] : DEFAULT_SELLER_ITEMS;`
);

edit(
  '5 no demo orders in app',
  `return SAMPLE_CUSTOMER_ORDERS;`,
  `return Capacitor.isNativePlatform() ? [] : SAMPLE_CUSTOMER_ORDERS;`
);

edit(
  '6 hide sidebar in app',
  `<aside className="w-full lg:w-72 shrink-0`,
  `<aside style={isApp ? { display: 'none' } : undefined} className="w-full lg:w-72 shrink-0`
);

edit(
  '7 main padding and back button',
  `<main className="flex-1 min-w-0 px-6 lg:px-8 pt-12 pb-10 overflow-x-hidden">`,
  `<main className={isApp ? 'flex-1 min-w-0 px-3 pt-3 pb-24 overflow-x-hidden' : 'flex-1 min-w-0 px-6 lg:px-8 pt-12 pb-10 overflow-x-hidden'}>
        {isApp && activeTab !== 'home' && (
          <div className="mb-3">
            <button
              type="button"
              onClick={() => handleTabChange('home')}
              className="mb-2 flex items-center gap-1.5 text-sm font-bold text-[#0F2E23]"
            >
              <span aria-hidden="true">←</span> Seller home
            </button>
            <h1 className="text-lg font-black text-[#0F2E23]">
              {navItems.find((n) => n.id === activeTab)?.label || 'Seller Dashboard'}
            </h1>
          </div>
        )}`
);

edit(
  '8 hide website header and cards in app',
  `{activeTab !== 'profile' ? (`,
  `{activeTab !== 'profile' && !isApp ? (`
);

edit(
  '9 app home',
  `{activeTab === 'profile' && (`,
  `{isApp && activeTab === 'home' && (
          <AppProductSellerHome
            name={profileName || displayName}
            isVerified={isVerified}
            subscription={subscription}
            total={stats.total}
            inStock={stats.inStock}
            lowCount={stats.lowStock + stats.outOfStock}
            sales={stats.totalRevenue}
            orderCount={orders.length}
            onOpenTab={handleTabChange}
            onPost={handleOpenCreateModal}
            onPlan={onOpenPlanDetails}
            onLogout={() => {
              dispatch(logout());
              toast.success('Logged out successfully');
              navigate('/');
            }}
          />
        )}

        {activeTab === 'profile' && (`
);

edit(
  '10 app products list',
  `{activeTab === 'products' && (`,
  `{isApp && activeTab === 'products' && (
          <AppProductList
            products={filteredProducts}
            total={productsList.length}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            stockFilter={stockStatusFilter}
            setStockFilter={setStockStatusFilter}
            threshold={lowStockThreshold}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteProduct}
            onAdjust={handleAdjustStock}
            onAdd={handleOpenCreateModal}
          />
        )}

        {!isApp && activeTab === 'products' && (`
);

edit(
  '11 app low stock list',
  `{activeTab === 'low_stock' && (`,
  `{isApp && activeTab === 'low_stock' && (
          <AppLowStockList
            products={lowStockProducts}
            threshold={lowStockThreshold}
            onThreshold={handleUpdateThreshold}
            onRestock={handleRestockProduct}
            onBulk={() => handleBulkRestockAll(10)}
            onEdit={handleOpenEditModal}
            outCount={stats.outOfStock}
            lowCount={stats.lowStock}
          />
        )}

        {!isApp && activeTab === 'low_stock' && (`
);

edit(
  '12 empty orders message',
  `{orders.map((ord) => (`,
  `{orders.length === 0 && (
                <p className="text-center text-sm text-slate-500 py-10">No orders yet. New customer orders will show here.</p>
              )}
              {orders.map((ord) => (`
);

edit(
  '13 reviews wrapper',
  `<div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs">`,
  `<div className={isApp ? '' : 'bg-white rounded-3xl p-8 border border-slate-200 shadow-xs'}>`
);

edit(
  '14 remove fake growth text',
  `<TrendingUp size={13} /> +18.4% compared to last month`,
  `<TrendingUp size={13} /> Total from your orders`
);

edit(
  '15 full screen product form (outer)',
  `className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"`,
  `className={isApp ? 'fixed inset-0 z-[120] bg-white flex' : 'fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto'}`
);

edit(
  '16 full screen product form (inner)',
  `className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-150"`,
  `className={isApp ? 'bg-white w-full h-full flex flex-col overflow-hidden' : 'bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-150'}`
);

edit(
  '17 product form top safe area',
  `<div className="px-5 py-4 bg-[#0F2E23] text-white flex items-center justify-between shrink-0">`,
  `<div className="px-5 py-4 bg-[#0F2E23] text-white flex items-center justify-between shrink-0" style={isApp ? { paddingTop: 'calc(var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) + 16px)' } : undefined}>`
);

edit(
  '18 product form bottom safe area',
  `<form onSubmit={handleSubmitProduct} className="p-5 overflow-y-auto space-y-4 text-xs">`,
  `<form onSubmit={handleSubmitProduct} className="p-5 overflow-y-auto space-y-4 text-xs" style={isApp ? { paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 24px)' } : undefined}>`
);

// Check everything first
let problems = 0;
const todo = [];
for (const e of edits) {
  if (src.includes(e.replace)) {
    console.log('already done : ' + e.name);
    continue;
  }
  const count = src.split(e.find).length - 1;
  if (count !== 1) {
    console.error('PROBLEM      : ' + e.name + '  (found ' + count + ' times, need exactly 1)');
    problems++;
  } else {
    todo.push(e);
  }
}

if (problems > 0) {
  console.error('\nNothing was changed. Send me the PROBLEM lines above.');
  process.exit(1);
}

if (todo.length === 0) {
  console.log('\nAll edits were already applied. Nothing to do.');
  process.exit(0);
}

if (!fs.existsSync(file + '.bak')) fs.writeFileSync(file + '.bak', src);

for (const e of todo) {
  src = src.replace(e.find, () => e.replace);
  console.log('applied      : ' + e.name);
}

fs.writeFileSync(file, src);
console.log('\nDone. Backup saved as ' + file + '.bak');
