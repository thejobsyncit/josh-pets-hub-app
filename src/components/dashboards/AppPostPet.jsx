import React, { useRef, useState } from 'react';
import { X, ArrowLeft, Camera, ImagePlus, Check } from 'lucide-react';

// Shown to the seller before publishing. Change here if the fee changes.
const LISTING_FEE = 200;

const CATS = [
  { id: 'dogs', label: 'Dogs', emoji: '🐶' },
  { id: 'cats', label: 'Cats', emoji: '🐱' },
  { id: 'birds', label: 'Birds', emoji: '🐦' },
  { id: 'fish', label: 'Fish', emoji: '🐟' },
  { id: 'reptiles', label: 'Reptiles', emoji: '🦎' },
  { id: 'small-pets', label: 'Small pets', emoji: '🐹' },
];

const AGES = ['2 months', '3 months', '6 months', '1 year'];

const STEP_TITLES = ['Add a photo', 'About the pet', 'Price and contact', 'Health and review'];

const inputCls =
  'w-full h-12 px-4 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15';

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

const AppPostPet = ({
  editListingId = null,
  breedsByType = {},
  title, setTitle,
  petType, onCategoryChange,
  breed, setBreed,
  customBreed, setCustomBreed,
  isCustomBreed, setIsCustomBreed,
  age, setAge,
  quantity, setQuantity,
  price, setPrice,
  originalPrice, setOriginalPrice,
  location, setLocation,
  contactPhone, setContactPhone,
  description, setDescription,
  imageFile, onImage,
  vaccinationFile, onVaccination,
  onClose,
  onSubmit,
}) => {
  const [step, setStep] = useState(0);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const vaccRef = useRef(null);

  const breedList = breedsByType[petType] || breedsByType.dogs || [];
  const finalBreed = String((isCustomBreed ? customBreed : breed) || '');

  const valid = [
    Boolean(imageFile) || Boolean(editListingId),
    Boolean(String(title || '').trim()) &&
      Boolean(finalBreed.trim()) &&
      Boolean(String(age || '').trim()) &&
      Number(quantity) >= 1,
    Number(price) > 0 &&
      Boolean(String(location || '').trim()) &&
      String(contactPhone || '').replace(/\D/g, '').length >= 10,
    Boolean(String(description || '').trim()),
  ];

  const hints = [
    'Add a photo to continue',
    'Fill the title, breed, age and quantity',
    'Enter the price, city and a 10 digit phone number',
    'Describe the pet\u2019s health to continue',
  ];

  const isLast = step === STEP_TITLES.length - 1;

  const handleNext = () => {
    if (!valid[step]) return;
    if (isLast) {
      onSubmit({ preventDefault: () => {} });
    } else {
      setStep(step + 1);
    }
  };

  const pickFile = (handler) => (e) => {
    handler(e);
    // lets the seller pick the same photo again later
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-[65] bg-[#FAF9F5] flex flex-col">
      {/* Header */}
      <div
        className="bg-[#0F2E23] px-4 pb-4 shrink-0"
        style={{ paddingTop: 'calc(var(--safe-area-inset-top, env(safe-area-inset-top, 0px)) + 12px)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-200">
              {editListingId ? 'Edit pet' : 'Post a pet'} · Step {step + 1} of {STEP_TITLES.length}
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
            <span
              key={t}
              className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#ffd000]' : 'bg-white/20'}`}
            />
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {step === 0 && (
          <>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={pickFile(onImage)} />
            <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={pickFile(onImage)} />

            {imageFile ? (
              <div className="space-y-3">
                <img src={imageFile} alt="Pet preview" className="w-full aspect-square object-cover rounded-3xl border border-slate-200" />
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => cameraRef.current?.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center justify-center gap-2">
                    <Camera size={18} /> Retake
                  </button>
                  <button type="button" onClick={() => galleryRef.current?.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center justify-center gap-2">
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
                  <p className="text-base font-extrabold text-[#0F2E23]">Show your pet</p>
                  <p className="text-sm text-slate-500 mt-1">A clear photo in good light sells faster.</p>
                </div>
                <div className="grid gap-3">
                  <button type="button" onClick={() => cameraRef.current?.click()} className="h-12 rounded-2xl bg-[#0F2E23] text-white text-sm font-bold flex items-center justify-center gap-2">
                    <Camera size={18} /> Take a photo
                  </button>
                  <button type="button" onClick={() => galleryRef.current?.click()} className="h-12 rounded-2xl bg-white border border-slate-200 text-[#0F2E23] text-sm font-bold flex items-center justify-center gap-2">
                    <ImagePlus size={18} /> Choose from gallery
                  </button>
                </div>
              </div>
            )}
            {editListingId && !imageFile && (
              <p className="text-xs text-slate-500">Your current photo stays the same unless you add a new one.</p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <Field label="What are you selling?">
              <div className="grid grid-cols-3 gap-2">
                {CATS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onCategoryChange(c.id)}
                    className={`rounded-2xl border-2 py-3 text-center ${petType === c.id ? 'border-[#0F2E23] bg-emerald-50' : 'border-slate-200 bg-white'}`}
                  >
                    <span className="block text-2xl">{c.emoji}</span>
                    <span className="block text-xs font-bold text-[#0F2E23] mt-1">{c.label}</span>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Breed">
              <select
                value={isCustomBreed ? 'other' : breed}
                onChange={(e) => {
                  if (e.target.value === 'other') {
                    setIsCustomBreed(true);
                    setBreed(customBreed || '');
                  } else {
                    setIsCustomBreed(false);
                    setBreed(e.target.value);
                  }
                }}
                className={inputCls}
              >
                {breedList.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
                <option value="other">Other breed (type it)</option>
              </select>
            </Field>

            {isCustomBreed && (
              <Field label="Breed name">
                <input
                  type="text"
                  value={customBreed}
                  onChange={(e) => {
                    setCustomBreed(e.target.value);
                    setBreed(e.target.value);
                  }}
                  placeholder="Type the breed"
                  className={inputCls}
                />
              </Field>
            )}

            <Field label="Listing title" hint="Example: Purebred Labrador puppies, vaccinated">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short and clear title" className={inputCls} />
            </Field>

            <Field label="Age">
              <input type="text" value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 3 months" className={inputCls} />
              <div className="flex flex-wrap gap-2 mt-2">
                {AGES.map((a) => (
                  <button key={a} type="button" onClick={() => setAge(a)} className={`px-3 py-1.5 rounded-full text-xs font-bold border ${age === a ? 'bg-[#0F2E23] text-white border-[#0F2E23]' : 'bg-white text-slate-600 border-slate-200'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="How many are available?">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setQuantity(Math.max(1, (Number(quantity) || 1) - 1))} className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-xl font-bold text-[#0F2E23]">-</button>
                <span className="flex-1 text-center text-xl font-extrabold text-[#0F2E23]">{Number(quantity) || 1}</span>
                <button type="button" onClick={() => setQuantity((Number(quantity) || 1) + 1)} className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-xl font-bold text-[#0F2E23]">+</button>
              </div>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Price (₹)">
              <input type="number" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 15000" className={inputCls} />
            </Field>
            <Field label="Original price (₹)" optional hint="Fill this to show a discount to buyers">
              <input type="number" inputMode="numeric" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="e.g. 20000" className={inputCls} />
            </Field>
            <Field label="City">
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Chennai" className={inputCls} />
            </Field>
            <Field label="Phone number" hint="Buyers will see this number on your listing">
              <input type="tel" inputMode="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="10 digit mobile number" className={inputCls} />
            </Field>
          </>
        )}

        {step === 3 && (
          <>
            <Field label="Health and details" hint="Mention vaccines, deworming, food and nature">
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell buyers about the pet"
                className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15"
              />
            </Field>

            <Field label="Vaccination certificate" optional hint="Photo only. PDF files are not supported yet">
              <input ref={vaccRef} type="file" accept="image/*" className="hidden" onChange={pickFile(onVaccination)} />
              <button type="button" onClick={() => vaccRef.current?.click()} className="w-full h-12 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center justify-center gap-2">
                {vaccinationFile ? (<><Check size={18} className="text-emerald-600" /> Certificate added. Tap to change</>) : (<><ImagePlus size={18} /> Add certificate photo</>)}
              </button>
            </Field>

            <div className="rounded-3xl bg-white border border-slate-200 p-3 flex gap-3 items-center">
              {imageFile ? (
                <img src={imageFile} alt="" className="w-16 h-16 rounded-2xl object-cover shrink-0" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-slate-100 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0F2E23] truncate">{title}</p>
                <p className="text-xs text-slate-500 truncate">{finalBreed} · {age} · {Number(quantity) || 1} available</p>
                <p className="text-sm font-extrabold text-[#0F2E23] mt-0.5">₹{Number(price || 0).toLocaleString('en-IN')}</p>
              </div>
            </div>

            {!editListingId && (
              <p className="text-xs text-slate-500">A listing fee of ₹{LISTING_FEE} is charged when you publish.</p>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div
        className="bg-white border-t border-slate-200 px-4 pt-3 shrink-0"
        style={{ paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 12px)' }}
      >
        {!valid[step] && <p className="text-xs text-amber-700 mb-2">{hints[step]}</p>}
        <div className="flex gap-3">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="h-12 px-5 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-[#0F2E23] flex items-center gap-1.5">
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            disabled={!valid[step]}
            className="flex-1 h-12 rounded-2xl bg-[#ffd000] text-[#0F2E23] text-sm font-extrabold disabled:opacity-40"
          >
            {isLast ? (editListingId ? 'Save changes' : 'Publish listing') : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppPostPet;
