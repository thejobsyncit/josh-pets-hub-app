import React, { useEffect, useState } from 'react';
import { Camera, Loader2, Save, Store, Phone, MapPin, FileText } from 'lucide-react';

const inputCls =
  'w-full h-12 px-4 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15';

const selectCls = inputCls + ' disabled:bg-slate-100 disabled:text-slate-400';

const Card = ({ title, Icon, children }) => (
  <section className="rounded-3xl bg-white border border-slate-100 shadow-sm p-4 space-y-4">
    <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0F2E23]">
      <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
        <Icon size={17} />
      </span>
      {title}
    </h3>
    {children}
  </section>
);

const Field = ({ label, hint, error, children }) => (
  <div>
    <span className="block text-sm font-bold text-[#0F2E23] mb-1.5">{label}</span>
    {children}
    {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    {error && (
      <p data-field-error="true" className="mt-1 text-xs font-semibold text-rose-600">
        {error}
      </p>
    )}
  </div>
);

const AppProfileForm = ({
  formData = {},
  errors = {},
  saving = false,
  onChange,
  onStateChange,
  onAvatar,
  onSubmit,
  states = [],
  districts = [],
  proofOptions = [],
}) => {
  // After a failed save, bring the first problem into view
  useEffect(() => {
    if (!Object.values(errors).some(Boolean)) return;
    const el = document.querySelector('[data-field-error="true"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [errors]);

  const [logoFailed, setLogoFailed] = useState(false);
  useEffect(() => { setLogoFailed(false); }, [formData.avatar]);

  const digits = (e) => onChange({ target: { name: e.target.name, value: e.target.value.replace(/\D/g, '') } });
  const shopLetter = String(formData.businessName || 'S').charAt(0).toUpperCase();
  const bioLen = String(formData.bio || '').trim().length;
  const showCurrentProof =
    formData.govtProofType && !proofOptions.includes(formData.govtProofType);

  return (
    <form onSubmit={onSubmit} className="space-y-4 pb-28">
      {/* Shop identity */}
      <section className="rounded-3xl bg-white border border-slate-100 shadow-sm p-4 space-y-4">
        <div className="flex items-center gap-4">
          <label className="relative shrink-0 cursor-pointer">
            {formData.avatar && !logoFailed ? (
              <img src={formData.avatar} alt="" onError={() => setLogoFailed(true)} className="w-20 h-20 rounded-3xl object-cover border-4 border-white shadow-md" />
            ) : (
              <span className="w-20 h-20 rounded-3xl bg-[#0F2E23] text-[#ffd000] flex items-center justify-center text-3xl font-extrabold shadow-md">
                {shopLetter}
              </span>
            )}
            <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#ffd000] text-[#0F2E23] flex items-center justify-center shadow-md">
              <Camera size={15} />
            </span>
            <input type="file" accept="image/*" onChange={onAvatar} className="hidden" />
          </label>
          <div className="min-w-0">
            <p className="text-base font-extrabold text-[#0F2E23] truncate">{formData.businessName || 'Your shop'}</p>
            <p className="text-xs text-slate-500">Tap the camera to change your logo</p>
          </div>
        </div>

        <Field label="Shop name" error={errors.businessName}>
          <input type="text" name="businessName" value={formData.businessName || ''} onChange={onChange} placeholder="e.g. Royal Paws Pet Store" className={inputCls} />
        </Field>

        <Field label="Your name" error={errors.name}>
          <input type="text" name="name" value={formData.name || ''} onChange={onChange} placeholder="e.g. Ramesh Kumar" className={inputCls} />
        </Field>
      </section>

      {/* About */}
      <Card title="About your shop" Icon={Store}>
        <Field label="Short description" hint={`At least 10 characters (${bioLen} so far)`} error={errors.bio}>
          <textarea
            name="bio"
            rows={4}
            value={formData.bio || ''}
            onChange={onChange}
            placeholder="What do you sell? What makes your shop special?"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F2E23] focus:ring-2 focus:ring-[#0F2E23]/15"
          />
        </Field>
        <Field label="Years in business">
          <input type="number" inputMode="numeric" min="0" max="50" name="experienceYears" value={formData.experienceYears ?? ''} onChange={onChange} className={inputCls} />
        </Field>
      </Card>

      {/* Contact */}
      <Card title="Contact" Icon={Phone}>
        <Field label="Mobile number" error={errors.mobile}>
          <input type="tel" inputMode="numeric" name="mobile" maxLength={10} value={formData.mobile || ''} onChange={digits} placeholder="10 digit mobile number" className={inputCls} />
        </Field>
        <Field label="WhatsApp number" error={errors.whatsapp}>
          <input type="tel" inputMode="numeric" name="whatsapp" maxLength={10} value={formData.whatsapp || ''} onChange={digits} placeholder="10 digit WhatsApp number" className={inputCls} />
          {formData.mobile && formData.whatsapp !== formData.mobile && (
            <button
              type="button"
              onClick={() => onChange({ target: { name: 'whatsapp', value: formData.mobile } })}
              className="mt-2 text-xs font-bold text-emerald-700"
            >
              Use the same number as mobile
            </button>
          )}
        </Field>
        <Field label="Email" hint="This is your login email and cannot be changed here">
          <input type="email" value={formData.email || ''} disabled className="w-full h-12 px-4 rounded-2xl bg-slate-100 border border-slate-200 text-base text-slate-500" />
        </Field>
      </Card>

      {/* Location */}
      <Card title="Location" Icon={MapPin}>
        <Field label="State" error={errors.state}>
          <select name="state" value={formData.state || ''} onChange={onStateChange} className={selectCls}>
            <option value="">Select state</option>
            {states.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </Field>
        <Field label="District or city" error={errors.city}>
          <select name="city" value={formData.city || ''} onChange={onChange} disabled={!formData.state} className={selectCls}>
            <option value="">{formData.state ? 'Select district or city' : 'Choose a state first'}</option>
            {districts.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Shop address" hint="Street, building and landmark" error={errors.address}>
          <input type="text" name="address" value={formData.address || ''} onChange={onChange} placeholder="e.g. 42 Commercial Street, near the metro" className={inputCls} />
        </Field>
      </Card>

      {/* Business proof */}
      <Card title="Business proof" Icon={FileText}>
        <Field label="Licence type" hint={formData.govtProofType || ''} error={errors.govtProofType}>
          <select name="govtProofType" value={formData.govtProofType || ''} onChange={onChange} className={selectCls}>
            {showCurrentProof && <option value={formData.govtProofType}>{formData.govtProofType}</option>}
            {proofOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </Field>
        <Field label="Licence number" error={errors.govtProofNumber}>
          <input type="text" name="govtProofNumber" value={formData.govtProofNumber || ''} onChange={onChange} placeholder="Your registration number" className={inputCls} />
        </Field>
      </Card>

      {/* Fixed save bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-4 pt-3"
        style={{ paddingBottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 12px)' }}
      >
        <button
          type="submit"
          disabled={saving}
          className="w-full h-12 rounded-2xl bg-[#0F2E23] text-white text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 size={17} className="animate-spin text-amber-300" /> Saving...
            </>
          ) : (
            <>
              <Save size={17} /> Save profile
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default AppProfileForm;
