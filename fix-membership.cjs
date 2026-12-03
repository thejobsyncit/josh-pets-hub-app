const fs = require('fs');
const f = 'src/pages/dashboards/AccountDashboard.jsx';
let s = fs.readFileSync(f, 'utf8');
const find = '{isValidPaidMembership ? (';
const n = s.split(find).length - 1;
if (n !== 1) { console.error('STOP: found ' + n + ' times. Nothing changed.'); process.exit(1); }
const rep = `{isValidPaidMembership && isApp ? (
  <div className="rounded-2xl p-4 bg-[#0F2E23] border border-[#D4AF37]/50 text-white flex items-center gap-3">
    <div className="min-w-0 flex-1">
      <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">
        {isVipMember ? 'VIP Member' : 'Standard Member'}
      </p>
      <p className="text-sm font-bold text-[#F3E5AB] truncate">
        {membership.packageName || 'Service Pass'}
      </p>
      <p className="text-[11px] text-white/70 mt-0.5">Valid 1 year • Active</p>
    </div>
    <button
      type="button"
      onClick={() => handleDownloadMembershipBill(membership)}
      className="shrink-0 px-3 py-2 rounded-xl bg-[#D4AF37] text-stone-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
    >
      <Download size={13} /> Bill
    </button>
  </div>
) : isValidPaidMembership ? (`;
s = s.replace(find, () => rep);
fs.writeFileSync(f, s, 'utf8');
console.log('Done.');