import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  HeartPulse,
  FileText,
  ArrowRight,
  Wallet,
  BookOpen,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialPendingDoctors = [
  {
    id: 1,
    name: 'Dr. Sanaullah Khan',
    city: 'Lahore',
    submitted: '2h ago',
    specialty: 'OB/GYN',
    pmc: 'PMC-48291',
    docs: '3 PDFs',
  },
  {
    id: 2,
    name: 'Dr. Mehwish Raza',
    city: 'Karachi',
    submitted: '5h ago',
    specialty: 'Pediatrician',
    pmc: 'PMC-51904',
    docs: '3 PDFs',
  },
  {
    id: 3,
    name: 'Dr. Bilal Qureshi',
    city: 'Islamabad',
    submitted: '1d ago',
    specialty: 'Maternal-Fetal',
    pmc: 'PMC-44120',
    docs: '2 PDFs',
  },
  {
    id: 4,
    name: 'Dr. Hina Farooq',
    city: 'Rawalpindi',
    submitted: '1d ago',
    specialty: 'Neonatologist',
    pmc: 'PMC-53018',
    docs: '3 PDFs',
  },
];

const sosDisputes = [
  {
    id: 'SOS-904',
    tag: 'WEEK 34',
    time: '4m ago',
    title: 'Amna Zafar — High BP alert, assigned OB/GYN unreachable',
    action: 'Dispatch On-Call',
    type: 'sos',
  },
  {
    id: 'SOS-901',
    tag: 'POSTPARTUM',
    time: '22m ago',
    title: 'Zainab Malik — Urgent pediatric triage escalation',
    action: 'Assign Specialist',
    type: 'triage',
  },
  {
    id: 'DSP-312',
    tag: 'REFUND',
    time: 'PKR 3,500',
    title: 'Missed video consult claim — Dr. Tariq Mahmood',
    action: 'Review Refund',
    type: 'refund',
  },
];

export default function Overview() {
  const [doctors, setDoctors] = useState(initialPendingDoctors);
  const [verifiedCount, setVerifiedCount] = useState(342);
  const [toast, setToast] = useState(null);

  const handleDecision = (doc, decision) => {
    setDoctors((prev) => prev.filter((d) => d.id !== doc.id));
    if (decision === 'Approved') {
      setVerifiedCount((c) => c + 1);
    }
    setToast(`${doc.name} has been ${decision.toLowerCase()}.`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Admin Dashboard"
        subtitle="Platform overview, care packages, and urgent queues"
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Hero Gradient Banner */}
        <section
          className="rounded-2xl p-6 lg:p-7 text-white shadow-sm"
          style={{
            background: 'linear-gradient(90deg, #353257 0%, #6D2337 100%)',
          }}
        >
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/80 mb-2">
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Live Operations · 99.98% Uptime
            </span>
            <span>142 active video & chat consultations right now</span>
          </div>

          <h3 className="text-2xl lg:text-3xl font-bold mb-5">
            Good afternoon, Ayesha — Maternal Care Network is running smoothly
          </h3>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/doctor-verification"
              className="inline-flex items-center gap-2 bg-white text-hb-indigo px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-100 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify {doctors.length + 8} Doctors
            </Link>
            <Link
              to="/disputes-sos"
              className="inline-flex items-center gap-2 bg-white/15 border border-white/25 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/25 transition"
            >
              <span className="text-[10px] font-bold tracking-wide bg-hb-sos px-1.5 py-0.5 rounded">
                SOS
              </span>
              2 SOS Alerts
            </Link>
          </div>
        </section>

        {/* 3 KPI Stat Cards (US-67) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-hb-muted">Registered Patients</span>
              <span className="w-9 h-9 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mb-3">
              <span className="text-3xl font-bold text-hb-text">14,820</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-hb-indigo bg-hb-indigoSoft px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                +6.4% mo
              </span>
            </div>
            <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-hb-indigo w-3/4 rounded-full" />
            </div>
            <p className="text-xs text-hb-muted">+842 this month</p>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-hb-muted">Verified Doctors</span>
              <span className="w-9 h-9 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mb-3">
              <span className="text-3xl font-bold text-hb-text">{verifiedCount}</span>
              <Link
                to="/doctor-verification"
                className="text-xs font-semibold text-hb-indigo bg-hb-indigoSoft px-2.5 py-1 rounded-full hover:bg-indigo-100 transition"
              >
                {doctors.length + 8} pending →
              </Link>
            </div>
            <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-hb-indigo w-[96%] rounded-full" />
            </div>
            <p className="text-xs text-hb-muted">96% PMC & CNIC credentialed</p>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-hb-muted">Active 9-Month Packages</span>
              <span className="w-9 h-9 rounded-xl bg-hb-roseSoft text-hb-maroon flex items-center justify-center">
                <HeartPulse className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-end justify-between mb-3">
              <span className="text-3xl font-bold text-hb-text">2,185</span>
              <span className="text-xs font-semibold text-hb-maroon bg-hb-roseSoft px-2.5 py-1 rounded-full">
                94.2% active
              </span>
            </div>
            <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-hb-maroon w-[94%] rounded-full" />
            </div>
            <p className="text-xs text-hb-muted">PKR 39.3M · T1 34% · T2 38% · T3 28%</p>
          </div>
        </section>

        {/* Main 2-Column Section: Pending Verifications + SOS Queue */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Pending Doctor Verifications (US-3) */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h4 className="text-lg font-bold text-hb-text">Pending Doctor Verifications</h4>
                <p className="text-xs text-hb-muted">
                  Review PMC licenses and degree documents before granting app access
                </p>
              </div>
              <Link
                to="/doctor-verification"
                className="text-xs font-semibold text-hb-indigo bg-hb-indigoSoft px-3 py-1.5 rounded-full hover:bg-indigo-100 transition inline-flex items-center gap-1"
              >
                Open Inspector <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                    <th className="py-2.5 pr-4">Physician</th>
                    <th className="py-2.5 px-4">Specialty & PMC</th>
                    <th className="py-2.5 px-4">Documents</th>
                    <th className="py-2.5 pl-4 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {doctors.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-hb-muted text-sm">
                        All pending verifications in this queue have been reviewed.
                      </td>
                    </tr>
                  ) : (
                    doctors.map((doc) => (
                      <tr key={doc.id} className="hover:bg-hb-bg/60 transition">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-hb-text">{doc.name}</p>
                          <p className="text-xs text-hb-muted">
                            {doc.city} · Submitted {doc.submitted}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-hb-text">{doc.specialty}</p>
                          <p className="text-xs text-hb-muted">{doc.pmc}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-hb-text bg-gray-100 px-2.5 py-1 rounded-lg">
                            <FileText className="w-3.5 h-3.5 text-hb-muted" />
                            {doc.docs}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleDecision(doc, 'Approved')}
                              className="px-3 py-1.5 rounded-lg bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark transition cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleDecision(doc, 'Rejected')}
                              className="px-3 py-1.5 rounded-lg bg-hb-roseSoft text-hb-maroon text-xs font-semibold hover:bg-red-100 transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: SOS & Disputes Queue (US-74) */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h4 className="text-lg font-bold text-hb-text">SOS & Disputes Queue</h4>
                <p className="text-xs text-hb-muted">Emergency escalations and refund tickets</p>
              </div>
              <span className="text-[11px] font-semibold bg-hb-roseSoft text-hb-sos px-2.5 py-1 rounded-full">
                Urgent
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {sosDisputes.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border ${
                    item.type === 'sos'
                      ? 'bg-hb-roseSoft/50 border-red-200'
                      : 'bg-hb-bg border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span
                      className={`font-bold ${
                        item.type === 'sos' ? 'text-hb-sos' : 'text-hb-indigo'
                      }`}
                    >
                      {item.id} · {item.tag}
                    </span>
                    <span className="text-hb-muted">{item.time}</span>
                  </div>
                  <p className="text-xs text-hb-text font-medium mb-3 leading-relaxed">
                    {item.title}
                  </p>
                  <div className="flex justify-end">
                    <Link
                      to="/disputes-sos"
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                        item.type === 'sos'
                          ? 'bg-hb-sos text-white hover:bg-red-800'
                          : item.type === 'triage'
                          ? 'bg-hb-indigo text-white hover:bg-hb-indigoDark'
                          : 'bg-hb-indigoSoft text-hb-indigo hover:bg-indigo-100'
                      }`}
                    >
                      {item.action}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom 3 Summary Cards (US-72, US-73, US-70) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Finance */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-hb-text">Doctor Payout Settlements</span>
              <Wallet className="w-4 h-4 text-hb-muted" />
            </div>
            <p className="text-2xl font-bold text-hb-text mb-3">PKR 1,420,500</p>
            <div className="flex items-center justify-between text-xs text-hb-muted">
              <span>38 physicians · Batch 6:00 PM</span>
              <Link to="/finance-payouts" className="text-hb-indigo font-semibold hover:underline">
                Manage →
              </Link>
            </div>
          </div>

          {/* RAG AI */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-hb-text">RAG AI Knowledge Base</span>
              <BookOpen className="w-4 h-4 text-hb-muted" />
            </div>
            <p className="text-2xl font-bold text-hb-text mb-3">128 Papers Indexed</p>
            <div className="flex items-center justify-between text-xs text-hb-muted">
              <span>WHO v4.2 & Pediatric synced 2h ago</span>
              <Link
                to="/rag-knowledge-base"
                className="text-hb-indigo font-semibold hover:underline"
              >
                Update →
              </Link>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-hb-text">Security & Login Logs</span>
              <ShieldAlert className="w-4 h-4 text-hb-muted" />
            </div>
            <p className="text-2xl font-bold text-hb-text mb-3">19 Failed Attempts</p>
            <div className="flex items-center justify-between text-xs text-hb-muted">
              <span>3 fake accounts flagged in 24h</span>
              <Link to="/system-logs" className="text-hb-indigo font-semibold hover:underline">
                Inspect →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}