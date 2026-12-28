import { useState } from 'react';
import {
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  Clock,
  Receipt,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialTickets = [
  {
    id: 'SOS-904',
    type: 'SOS',
    tag: 'WEEK 34',
    patient: 'Amna Zafar',
    doctor: 'Assigned OB/GYN unreachable',
    detail: 'High BP alert (162/104 mmHg). Emergency SMS triggered with GPS coordinates.',
    time: '4m ago',
    amount: null,
    status: 'Open',
    priority: 'Critical',
  },
  {
    id: 'SOS-901',
    type: 'SOS',
    tag: 'POSTPARTUM',
    patient: 'Zainab Malik',
    doctor: 'Pending Pediatrician',
    detail: 'Urgent pediatric triage escalation requested by caretaker.',
    time: '22m ago',
    amount: null,
    status: 'In Progress',
    priority: 'High',
  },
  {
    id: 'DSP-312',
    type: 'Dispute',
    tag: 'REFUND',
    patient: 'Hira Usman',
    doctor: 'Dr. Tariq Mahmood',
    detail: 'Missed scheduled video consultation claim — patient requested full refund.',
    time: '2h ago',
    amount: 'PKR 3,500',
    status: 'Open',
    priority: 'Medium',
  },
  {
    id: 'DSP-309',
    type: 'Dispute',
    tag: 'BILLING',
    patient: 'Sadia Ahmed',
    doctor: 'Dr. Sanaullah Khan',
    detail: 'Duplicate charge reported on JazzCash for 9-month care package renewal.',
    time: '1d ago',
    amount: 'PKR 18,000',
    status: 'Resolved',
    priority: 'Medium',
  },
];

export default function DisputesSos() {
  const [tickets, setTickets] = useState(initialTickets);
  const [filter, setFilter] = useState('All');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateTicketStatus = (id, status, actionLabel) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );
    showToast(`${id}: ${actionLabel}`);
  };

  const filtered = tickets.filter((t) => {
    if (filter === 'All') return true;
    if (filter === 'SOS') return t.type === 'SOS';
    if (filter === 'Disputes') return t.type === 'Dispute';
    return t.status === filter;
  });

  const activeSosCount = tickets.filter(
    (t) => t.type === 'SOS' && t.status !== 'Resolved'
  ).length;
  const openDisputesCount = tickets.filter(
    (t) => t.type === 'Dispute' && t.status !== 'Resolved'
  ).length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Disputes & SOS"
        subtitle="Manage emergency SOS escalations, patient disputes, and refund tickets"
      />

      <main className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg text-center sm:text-left">
            {toast}
          </div>
        )}

        {/* Top Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-white border border-red-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-hb-muted">Active SOS Alerts</p>
              <p className="text-2xl font-bold text-hb-sos mt-1">{activeSosCount}</p>
            </div>
            <span className="w-10 h-10 shrink-0 rounded-xl bg-hb-roseSoft text-hb-sos flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-hb-muted">Open Refund Disputes</p>
              <p className="text-2xl font-bold text-hb-indigo mt-1">{openDisputesCount}</p>
            </div>
            <span className="w-10 h-10 shrink-0 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 sm:col-span-2 md:col-span-1">
            <div className="min-w-0">
              <p className="text-xs font-medium text-hb-muted">Resolved Tickets</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{resolvedCount}</p>
            </div>
            <span className="w-10 h-10 shrink-0 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </div>
        </section>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'SOS', 'Disputes', 'Open', 'Resolved'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-hb-indigo text-white'
                  : 'bg-white border border-gray-200 text-hb-muted hover:text-hb-text'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tickets Queue */}
        <section className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-center text-hb-muted text-sm">
              No SOS alerts or dispute tickets found in this view.
            </div>
          ) : (
            filtered.map((t) => (
              <div
                key={t.id}
                className={`rounded-2xl p-4 sm:p-5 border shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  t.type === 'SOS' && t.status !== 'Resolved'
                    ? 'bg-hb-roseSoft/40 border-red-200'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold whitespace-nowrap ${
                        t.type === 'SOS' ? 'text-hb-sos' : 'text-hb-indigo'
                      }`}
                    >
                      {t.id} · {t.tag}
                    </span>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                        t.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : t.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-700'
                          : t.type === 'SOS'
                          ? 'bg-hb-sos text-white'
                          : 'bg-hb-indigoSoft text-hb-indigo'
                      }`}
                    >
                      {t.status}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs text-hb-muted whitespace-nowrap">
                      <Clock className="w-3 h-3 shrink-0" />
                      {t.time}
                    </span>

                    {t.amount && (
                      <span className="text-xs font-semibold text-hb-maroon bg-hb-roseSoft px-2 py-0.5 rounded whitespace-nowrap">
                        {t.amount}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-hb-text break-words">
                    {t.patient}{' '}
                    <span className="font-normal text-hb-muted">· {t.doctor}</span>
                  </p>
                  <p className="text-xs text-hb-text/80 leading-relaxed break-words">
                    {t.detail}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
                  {t.status !== 'Resolved' ? (
                    <>
                      {t.type === 'SOS' ? (
                        <>
                          <button
                            onClick={() =>
                              updateTicketStatus(
                                t.id,
                                'In Progress',
                                'On-call OB/GYN dispatched.'
                              )
                            }
                            className="inline-flex flex-1 sm:flex-none justify-center items-center gap-1.5 px-3.5 py-2 rounded-xl bg-hb-sos text-white text-xs font-semibold hover:bg-red-800 transition cursor-pointer whitespace-nowrap"
                          >
                            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                            Dispatch On-Call
                          </button>
                          <button
                            onClick={() =>
                              updateTicketStatus(
                                t.id,
                                'In Progress',
                                'Specialist assigned to patient.'
                              )
                            }
                            className="inline-flex flex-1 sm:flex-none justify-center items-center gap-1.5 px-3.5 py-2 rounded-xl bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark transition cursor-pointer whitespace-nowrap"
                          >
                            <UserPlus className="w-3.5 h-3.5 shrink-0" />
                            Assign Specialist
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() =>
                            updateTicketStatus(
                              t.id,
                              'Resolved',
                              'Refund approved & ticket resolved.'
                            )
                          }
                          className="inline-flex flex-1 sm:flex-none justify-center items-center gap-1.5 px-3.5 py-2 rounded-xl bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark transition cursor-pointer whitespace-nowrap"
                        >
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          Approve Refund
                        </button>
                      )}

                      <button
                        onClick={() =>
                          updateTicketStatus(t.id, 'Resolved', 'Marked as resolved.')
                        }
                        className="inline-flex flex-1 sm:flex-none justify-center items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-hb-text hover:bg-gray-50 transition cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                        Resolve
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Completed
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}