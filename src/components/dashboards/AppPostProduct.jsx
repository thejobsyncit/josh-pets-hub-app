import React, { useRef, useState } from 'react';
import { X, ArrowLeft, Camera, ImagePlus, Check, Plus, Minus } from 'lucide-react';

const DEPT_EMOJI = {
  dogs: '🐶',
  cats: '🐱',
  birds: '🐦',
  reptiles: '🦎',
  fish: '🐟',
  pharmacy: '💊',
};

const STEP_TITLES = ['Add a photo', 'About the product', 'Price and stock', 'Details and review'];

const inputCls =
  'w-full h-12 px-4 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15';

// Makes the photo small before saving (phone photos are often several MB)
const shrinkPhoto = (file, max = 900) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const Field = ({ label, optional, hint, children }) => (
  <div>
    <div className="flex items-baseline justify-between mb-1.5">
      <span className="text-sm font-bold text-[#0F2E23]">{label}</span>
      {optional && <span className="text-xs text-slate-400">Optional</span>}
    </div>
    {children}
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

// Real photo from public/categories/<id>.jpg, emoji if the file is missing
const DeptImage = ({ id }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="text-3xl">{DEPT_EMOJI[id] || '🐾'}</span>;
  return (
    <img
      src={`/categories/${id}.jpg`}
      alt=""
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
};

const Switch = ({ label, hint, checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="w-full flex items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-4 py-3 text-left"
  >
    <span className="min-w-0">
      <span className="block text-sm font-bold text-[#0F2E23]">{label}</span>
      {hint && <span className="block text-xs text-slate-500">{hint}</span>}
    </span>
    <span className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${checked ? 'bg-emerald-600' : 'bg-slate-300'}`}>
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </span>
  </button>
);

const AppPostProduct = ({
  isEditing = false,
  submitting = false,
  lowStockThreshold = 5,
  departments = [],
  categoriesMap = {},
  brands = [],
  formName, setFormName,
  formPetType, setFormPetType,
  formCategory, setFormCategory,
  formBrand, setFormBrand,
  formCustomBrand, setFormCustomBrand,
  formSku, setFormSku,
  formPrice, setFormPrice,
  formDiscountPrice, setFormDiscountPrice,
  formStock, setFormStock,
  formImages, setFormImages,
  productImageError, setProductImageError,
  formDescription, setFormDescription,
  formIsFeatured, setFormIsFeatured,
  formIsBestSeller, setFormIsBestSeller,
  formRequiresPrescription, setFormRequiresPrescription,
  onClose,
  onSubmit,
}) => {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const categories = categoriesMap[formPetType] || [];
  const brandOk =
    Boolean(formBrand) && (formBrand !== 'Other' || Boolean(String(formCustomBrand || '').trim()));
  const finalBrand = formBrand === 'Other' ? String(formCustomBrand || '').trim() : formBrand;
  const stockNum = Number(formStock) || 0;
  const priceNum = Number(formPrice) || 0;
  const offerNum = Number(formDiscountPrice) || 0;

  const valid = [
    Boolean(formImages && String(formImages).trim()),
    Boolean(String(formName || '').trim()) && Boolean(formPetType) && Boolean(formCategory) && brandOk,
    priceNum > 0 && formStock !== '' && Number(formStock) >= 0,
    true,
  ];

  const hints = [
    'Add a photo to continue',
    'Fill the title, department, category and brand',
    'Enter the price and how many you have',
    '',
  ];

  const isLast = step === STEP_TITLES.length - 1;

  const handleNext = () => {
    if (!valid[step] || submitting) return;
    if (isLast) {
      onSubmit({ preventDefault: () => {} });
    } else {
      setStep(step + 1);
    }
  };

  const handlePhoto = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!String(file.type).startsWith('image/')) {
      setProductImageError('Please choose a photo (JPG, PNG or WEBP).');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await shrinkPhoto(file);
      setFormImages(dataUrl);
      setProductImageError('');
    } catch (err) {
      setProductImageError('Could not read this photo. Please try another one.');
    } finally {
      setBusy(false);
    }
  };

  const setStock = (n) => setFormStock(String(Math.max(0, n)));

  return (
    <div className="fixed inset-0 z-[120] bg-[#FAF9F5] flex flex-col">
      {/* Header */}
      <div
        className="bg-[#0F2E23] px-4 pb-4 shrink-0"
        style={{ paddingTop: 'calc(var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) + 12px)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-200">
              {isEditing ? 'Edit product' : 'Post a product'} · Step {step + 1} of {STEP_TITLES.length}
            </p>
            <h2 className="text-lg font-extrabold" style={{ color: '#ffffff' }}>
              {STEP_TITLES[step]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-3 flex gap-1.5">
          {STEP_TITLES.map((t, i) => (
            <span key={t} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#ffd000]' : 'bg-white/20'}`} />
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {step === 0 && (
          <>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handlePhoto} />
            <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

            {formImages ? (
              <div className="space-y-3">
                <img src={formImages} alt="Product preview" className="w-full aspect-square object-cover rounded-3xl border border-slate-200 bg-white" />
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => cameraRef.current && cameraRef.current.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center justify-center gap-2">
                    <Camera size={18} /> Retake
                  </button>
                  <button type="button" onClick={() => galleryRef.current && galleryRef.current.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center justify-center gap-2">
                    <ImagePlus size={18} /> Choose another
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-6 text-center space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-[#ffd000]/20 text-[#0F2E23] flex items-center justify-center">
                  <Camera size={28} />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#0F2E23]">Show your product</p>
                  <p className="text-sm text-slate-500 mt-1">A clear photo on a plain background sells faster.</p>
                </div>
                <div className="grid gap-3">
                  <button type="button" onClick={() => cameraRef.current && cameraRef.current.click()} className="h-12 rounded-2xl bg-[#0F2E23] text-white text-sm font-bold flex items-center justify-center gap-2">
                    <Camera size={18} /> Take a photo
                  </button>
                  <button type="button" onClick={() => galleryRef.current && galleryRef.current.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-[#0F2E23] text-sm font-bold flex items-center justify-center gap-2">
                    <ImagePlus size={18} /> Choose from gallery
                  </button>
                </div>
              </div>
            )}
            {busy && <p className="text-xs text-slate-500">Preparing your photo...</p>}
            {productImageError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{productImageError}</p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Product title" hint="Example: Royal Canin Maxi Adult Dry Dog Food 15kg">
              <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Short and clear title" className={inputCls} />
            </Field>

            <Field label="Who is it for?">
              <div className="grid grid-cols-3 gap-2">
                {departments.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setFormPetType(d.id);
                      setFormCategory('');
                    }}
                    className={`rounded-2xl overflow-hidden border-2 bg-white ${formPetType === d.id ? 'border-[#0F2E23] ring-2 ring-[#0F2E23]/20' : 'border-slate-200'}`}
                  >
                    <span className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-100">
                      <DeptImage id={d.id} />
                      {formPetType === d.id && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#0F2E23] text-white flex items-center justify-center">
                          <Check size={12} />
                        </span>
                      )}
                    </span>
                    <span className="block px-1 py-2 text-center text-[11px] font-bold leading-tight text-[#0F2E23]">{d.label}</span>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Category">
              {formPetType ? (
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormCategory(c)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border ${formCategory === c ? 'bg-[#0F2E23] text-white border-[#0F2E23]' : 'bg-white text-slate-600 border-slate-200'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Choose who it is for first.</p>
              )}
            </Field>

            <Field label="Brand">
              <select value={formBrand} onChange={(e) => setFormBrand(e.target.value)} className={inputCls}>
                <option value="" disabled>Select brand</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
                <option value="Other">Other brand (type it)</option>
              </select>
            </Field>

            {formBrand === 'Other' && (
              <Field label="Brand name">
                <input type="text" value={formCustomBrand} onChange={(e) => setFormCustomBrand(e.target.value)} placeholder="Type the brand" className={inputCls} />
              </Field>
            )}

            <Field label="SKU or item code" optional>
              <input type="text" value={formSku} onChange={(e) => setFormSku(e.target.value)} placeholder="e.g. DOG-RC-MAXI-15" className={inputCls} />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Regular price (₹)">
              <input type="number" inputMode="numeric" min="1" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} placeholder="e.g. 1499" className={inputCls} />
            </Field>

            <Field label="Offer price (₹)" optional hint="Fill this to show a discount to buyers">
              <input type="number" inputMode="numeric" min="1" value={formDiscountPrice} onChange={(e) => setFormDiscountPrice(e.target.value)} placeholder="e.g. 1299" className={inputCls} />
            </Field>
            {offerNum > 0 && priceNum > 0 && offerNum >= priceNum && (
              <p className="text-xs text-amber-700">The offer price is not lower than the regular price, so no discount will show.</p>
            )}

            <Field label="How many do you have?">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setStock(stockNum - 1)} aria-label="Less" className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-[#0F2E23] flex items-center justify-center">
                  <Minus size={18} />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  placeholder="0"
                  className="flex-1 h-12 rounded-2xl bg-white border border-slate-200 text-center text-xl font-extrabold text-[#0F2E23] focus:outline-none focus:border-[#0F2E23]"
                />
                <button type="button" onClick={() => setStock(stockNum + 1)} aria-label="More" className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-[#0F2E23] flex items-center justify-center">
                  <Plus size={18} />
                </button>
              </div>
              {formStock !== '' && stockNum <= lowStockThreshold && (
                <p className="mt-1.5 text-xs font-semibold text-amber-700">
                  {stockNum === 0 ? 'Out of stock.' : `Low stock alert will show (alert at ${lowStockThreshold} or fewer).`}
                </p>
              )}
            </Field>
          </>
        )}

        {step === 3 && (
          <>
            <Field label="Short description" optional hint="Key features, serving advice, health benefits">
              <textarea
                rows={4}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Tell buyers about the product"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15"
              />
            </Field>

            <div className="space-y-2">
              <Switch label="Featured product" checked={Boolean(formIsFeatured)} onChange={setFormIsFeatured} />
              <Switch label="Best seller badge" checked={Boolean(formIsBestSeller)} onChange={setFormIsBestSeller} />
              <Switch label="Needs a prescription" checked={Boolean(formRequiresPrescription)} onChange={setFormRequiresPrescription} />
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 p-3 flex gap-3 items-center">
              {formImages ? (
                <img src={formImages} alt="" className="w-16 h-16 rounded-2xl object-cover shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-slate-100 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0F2E23] truncate">{formName}</p>
                <p className="text-xs text-slate-500 truncate">{finalBrand} · {formCategory}</p>
                <p className="text-sm font-extrabold text-[#0F2E23] mt-0.5">
                  ₹{(offerNum > 0 && offerNum < priceNum ? offerNum : priceNum).toLocaleString('en-IN')}
                  {offerNum > 0 && offerNum < priceNum && (
                    <span className="ml-1.5 text-xs font-semibold text-slate-400 line-through">₹{priceNum.toLocaleString('en-IN')}</span>
                  )}
                  <span className="ml-2 text-xs font-semibold text-slate-500">{stockNum} in stock</span>
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              {isEditing ? 'Your changes show in the shop right away.' : 'Your product shows in the shop right after you publish.'}
            </p>
          </>
        )}
      </div>

      {/* Footer */}
      <div
        className="bg-white border-t border-slate-200 px-4 pt-3 shrink-0"
        style={{ paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 12px)' }}
      >
        {!valid[step] && hints[step] && <p className="text-xs text-amber-700 mb-2">{hints[step]}</p>}
        <div className="flex gap-3">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="h-12 px-5 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center gap-1.5">
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={!valid[step] || submitting || busy}
            className="flex-1 h-12 rounded-2xl bg-[#ffd000] text-[#0F2E23] text-sm font-extrabold disabled:opacity-40"
          >
            {submitting ? 'Saving...' : isLast ? (isEditing ? 'Save changes' : 'Publish to shop') : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppPostProduct;
