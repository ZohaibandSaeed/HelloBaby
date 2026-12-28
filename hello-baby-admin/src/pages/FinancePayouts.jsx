import { useState } from 'react';
import {
  Wallet,
  Percent,
  CheckCircle2,
  Clock,
  CreditCard,
  Save,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialPayouts = [
  {
    id: 'PAY-1041',
    doctor: 'Dr. Ayesha Noor',
    specialty: 'OB/GYN',
    packages: 18,
    gross: 324000,
    method: 'JazzCash / Bank',
    status: 'Pending',
  },
  {
    id: 'PAY-1040',
    doctor: 'Dr. Sanaullah Khan',
    specialty: 'OB/GYN',
    packages: 12,
    gross: 216000,
    method: 'EasyPaisa',
    status: 'Pending',
  },
  {
    id: 'PAY-1039',
    doctor: 'Dr. Mehwish Raza',
    specialty: 'Pediatrician',
    packages: 9,
    gross: 162000,
    method: 'Bank Transfer',
    status: 'Paid',
  },
  {
    id: 'PAY-1038',
    doctor: 'Dr. Bilal Qureshi',
    specialty: 'Maternal-Fetal',
    packages: 15,
    gross: 270000,
    method: 'Bank Transfer',
    status: 'Paid',
  },
];

export default function FinancePayouts() {
  const [payouts, setPayouts] = useState(initialPayouts);
  const [commissionRate, setCommissionRate] = useState(15);
  const [draftRate, setDraftRate] = useState(15);
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveRate = (e) => {
    e.preventDefault();
    const numeric = Math.min(50, Math.max(0, Number(draftRate) || 0));
    setCommissionRate(numeric);
    setDraftRate(numeric);
    showToast(`Platform commission rate updated to ${numeric}%.`);
  };

  const markAsPaid = (id) => {
    setPayouts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p))
    );
    showToast(`Payout ${id} marked as Paid.`);
  };

  const filtered = payouts.filter(
    (p) => filter === 'All' || p.status === filter
  );

  const totalPendingNet = payouts
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + p.gross * (1 - commissionRate / 100), 0);

  const totalPlatformCommission = payouts.reduce(
    (sum, p) => sum + p.gross * (commissionRate / 100),
    0
  );

  const totalSettledNet = payouts
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.gross * (1 - commissionRate / 100), 0);

  const formatPKR = (amount) => `PKR ${Math.round(amount).toLocaleString()}`;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Finance & Payouts"
        subtitle="Manage subscription commission rates and doctor payout settlements "
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Top Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Pending Doctor Payouts</p>
              <p className="text-2xl font-bold text-hb-text mt-1">
                {formatPKR(totalPendingNet)}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">
                Platform Commission ({commissionRate}%)
              </p>
              <p className="text-2xl font-bold text-hb-maroon mt-1">
                {formatPKR(totalPlatformCommission)}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-roseSoft text-hb-maroon flex items-center justify-center">
              <Percent className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Settled Payouts</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                {formatPKR(totalSettledNet)}
              </p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </span>
          </div>
        </section>

        {/* Commission Configuration + Payouts Table */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Commission Rate Card */}
          <form
            onSubmit={handleSaveRate}
            className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
                <Percent className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-hb-text text-sm">Commission Rate</h4>
                <p className="text-xs text-hb-muted">Applied to 9-month care packages</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-hb-muted mb-1">
                Platform Fee (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={draftRate}
                onChange={(e) => setDraftRate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold border border-gray-200 rounded-xl bg-hb-bg focus:outline-none focus:border-hb-indigo"
              />
              <p className="text-[11px] text-hb-muted mt-1.5">
                Doctors receive <span className="font-semibold text-hb-text">{100 - (Number(draftRate) || 0)}%</span> net share per package.
              </p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-hb-indigo text-white text-sm font-semibold hover:bg-hb-indigoDark transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Update Rate
            </button>
          </form>

          {/* Payout Settlements Table */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-hb-text">Doctor Payout Settlements</h4>
                <p className="text-xs text-hb-muted">
                  Calculated automatically using the {commissionRate}% commission rate
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {['All', 'Pending', 'Paid'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      filter === tab
                        ? 'bg-hb-indigo text-white'
                        : 'bg-hb-bg text-hb-muted hover:text-hb-text'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                    <th className="py-3 pr-4">Physician</th>
                    <th className="py-3 px-4">Gross</th>
                    <th className="py-3 px-4">Net Payout</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filtered.map((p) => {
                    const net = p.gross * (1 - commissionRate / 100);
                    return (
                      <tr key={p.id} className="hover:bg-hb-bg/60 transition">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-hb-text">{p.doctor}</p>
                          <p className="text-xs text-hb-muted flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            {p.method} · {p.packages} pkgs
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-hb-muted">
                          {formatPKR(p.gross)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-hb-text">
                          {formatPKR(net)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                              p.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          {p.status === 'Pending' ? (
                            <button
                              onClick={() => markAsPaid(p.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-xs text-hb-muted font-medium">Settled</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}