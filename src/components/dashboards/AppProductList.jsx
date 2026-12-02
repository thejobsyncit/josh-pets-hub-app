import React, { useState } from 'react';
import {
  Package,
  Search,
  X,
  Plus,
  Minus,
  Pencil,
  Trash2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const pidOf = (p) => p._id || p.id;

const imgOf = (p) => (Array.isArray(p.images) && p.images[0]) || p.image || '';

// Product photo, or a box icon if the photo is missing or broken
const ProductImg = ({ product, size = 'w-20 h-20' }) => {
  const [failed, setFailed] = useState(false);
  const src = imgOf(product);
  if (!src || failed) {
    return (
      <div className={`${size} rounded-xl bg-slate-100 text-slate-300 flex items-center justify-center shrink-0`}>
        <Package size={26} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className={`${size} rounded-xl object-cover border border-slate-200 bg-slate-50 shrink-0`}
    />
  );
};

const StockChip = ({ stock, threshold }) => {
  const n = Number(stock) || 0;
  if (n === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <AlertCircle size={11} /> Out of stock
      </span>
    );
  }
  if (n <= threshold) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <AlertTriangle size={11} /> Low: {n} left
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <CheckCircle2 size={11} /> {n} in stock
    </span>
  );
};

const Fab = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Post a new product"
    className="fixed right-4 z-40 w-14 h-14 rounded-full bg-[#ffd000] text-[#0F2E23] shadow-lg flex items-center justify-center"
    style={{ bottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 16px)' }}
  >
    <Plus size={26} />
  </button>
);

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in_stock', label: 'In stock' },
  { id: 'low_stock', label: 'Low stock' },
  { id: 'out_of_stock', label: 'Out of stock' },
];

export const AppProductList = ({
  products = [],
  total = 0,
  searchQuery = '',
  setSearchQuery,
  stockFilter = 'all',
  setStockFilter,
  threshold = 5,
  onEdit,
  onDelete,
  onAdjust,
  onAdd,
}) => (
  <div className="space-y-3">
    {/* Search */}
    <div className="relative">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        placeholder="Search your products"
        value={searchQuery}
        onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
        className="w-full pl-10 pr-9 py-3 rounded-2xl text-sm bg-white border border-slate-200 focus:outline-none focus:border-[#0F2E23]"
      />
      {searchQuery ? (
        <button
          type="button"
          onClick={() => setSearchQuery && setSearchQuery('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        >
          <X size={16} />
        </button>
      ) : null}
    </div>

    {/* Stock filter chips */}
    <div className="flex gap-2 overflow-x-auto -mx-3 px-3 pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => setStockFilter && setStockFilter(f.id)}
          className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${
            stockFilter === f.id
              ? 'bg-[#0F2E23] text-white border-[#0F2E23]'
              : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>

    {/* List */}
    {products.length === 0 ? (
      <div className="rounded-3xl bg-white border border-dashed border-slate-200 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Package size={26} />
        </div>
        <h3 className="mt-3 text-base font-extrabold text-[#0F2E23]">
          {total === 0 ? 'No products yet' : 'No products match'}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {total === 0 ? 'Post your first product to start selling.' : 'Clear the search or pick another filter.'}
        </p>
        {total === 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 px-5 py-2.5 rounded-2xl bg-[#ffd000] text-[#0F2E23] text-sm font-extrabold"
          >
            Post a product
          </button>
        )}
      </div>
    ) : (
      <div className="space-y-3">
        {products.map((p) => {
          const pid = pidOf(p);
          const stockNum = Number(p.stock) || 0;
          const price = p.discountPrice || p.price || 0;
          const hasDiscount = p.discountPrice && p.price && p.price > p.discountPrice;
          return (
            <div key={pid} className="flex gap-3 bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
              <ProductImg product={p} />
              <div className="min-w-0 flex-1 flex flex-col">
                <h3 className="text-sm font-extrabold text-[#0F2E23] leading-snug line-clamp-2">{p.name}</h3>
                <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">{p.brand || 'Generic'}</p>
                <div className="mt-1">
                  <StockChip stock={stockNum} threshold={threshold} />
                </div>
                <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    {hasDiscount && (
                      <span className="block text-[10px] text-slate-400 line-through font-bold">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </span>
                    )}
                    <span className="text-base font-extrabold text-[#0F2E23]">₹{Number(price).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => onAdjust && onAdjust(pid, -1)}
                        disabled={stockNum <= 0}
                        aria-label="Decrease stock"
                        className="w-9 h-9 flex items-center justify-center text-slate-600 disabled:opacity-30"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="min-w-[24px] text-center text-xs font-extrabold text-slate-800">{stockNum}</span>
                      <button
                        type="button"
                        onClick={() => onAdjust && onAdjust(pid, 1)}
                        aria-label="Increase stock"
                        className="w-9 h-9 flex items-center justify-center text-slate-600"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEdit && onEdit(p)}
                      aria-label="Edit product"
                      className="w-9 h-9 rounded-xl border border-[#0F2E23] text-[#0F2E23] bg-white flex items-center justify-center"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete && onDelete(pid, p.name)}
                      aria-label="Remove product"
                      className="w-9 h-9 rounded-xl border border-rose-200 text-rose-600 bg-rose-50 flex items-center justify-center"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}

    <Fab onClick={onAdd} />
  </div>
);

const THRESHOLDS = [3, 5, 10, 15, 20];

export const AppLowStockList = ({
  products = [],
  threshold = 5,
  onThreshold,
  onRestock,
  onBulk,
  onEdit,
  outCount = 0,
  lowCount = 0,
}) => (
  <div className="space-y-3">
    {/* Summary */}
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-2xl bg-white border border-rose-200 p-3">
        <p className="text-xl font-extrabold text-rose-700 leading-tight">{outCount}</p>
        <p className="text-[11px] font-semibold text-slate-500 mt-0.5">Out of stock</p>
      </div>
      <div className="rounded-2xl bg-white border border-amber-200 p-3">
        <p className="text-xl font-extrabold text-amber-700 leading-tight">{lowCount}</p>
        <p className="text-[11px] font-semibold text-slate-500 mt-0.5">Running low</p>
      </div>
    </div>

    {/* Alert level */}
    <div>
      <p className="text-xs font-bold text-slate-600 mb-2">Alert me when stock is at or below</p>
      <div className="flex gap-2 overflow-x-auto -mx-3 px-3 pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
        {THRESHOLDS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onThreshold && onThreshold(t)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold border ${
              threshold === t
                ? 'bg-[#0F2E23] text-white border-[#0F2E23]'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            {t} units
          </button>
        ))}
      </div>
    </div>

    {products.length === 0 ? (
      <div className="rounded-3xl bg-white border border-emerald-200 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 size={28} />
        </div>
        <h3 className="mt-3 text-base font-extrabold text-[#0F2E23]">All stock is healthy</h3>
        <p className="mt-1 text-xs text-slate-500">
          No product is at or below {threshold} units.
        </p>
      </div>
    ) : (
      <>
        <button
          type="button"
          onClick={onBulk}
          className="w-full rounded-2xl bg-[#ffd000] text-[#0F2E23] py-3 flex items-center justify-center gap-2 text-sm font-extrabold active:scale-[0.98] transition-transform"
        >
          <RefreshCw size={16} /> Restock all +10
        </button>

        <div className="space-y-3">
          {products.map((p) => {
            const pid = pidOf(p);
            const stockNum = Number(p.stock) || 0;
            return (
              <div key={pid} className="bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
                <div className="flex gap-3">
                  <ProductImg product={p} size="w-16 h-16" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-[#0F2E23] leading-snug line-clamp-2">{p.name}</h3>
                    <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">{p.brand || 'Generic'}</p>
                    <div className="mt-1">
                      <StockChip stock={stockNum} threshold={threshold} />
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  {[5, 10, 25].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onRestock && onRestock(pid, q)}
                      className="flex-1 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-extrabold active:scale-[0.97] transition-transform"
                    >
                      +{q}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onEdit && onEdit(p)}
                    aria-label="Edit product"
                    className="w-10 h-10 rounded-xl border border-[#0F2E23] text-[#0F2E23] bg-white flex items-center justify-center shrink-0"
                  >
                    <Pencil size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </>
    )}
  </div>
);

export default AppProductList;
