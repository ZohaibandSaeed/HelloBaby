import { useState } from 'react';
import {
  Users,
  Search,
  Ban,
  CheckCircle2,
  Trash2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialAccounts = [
  {
    id: 1,
    name: 'Amna Zafar',
    email: 'amna.zafar@gmail.com',
    role: 'Patient',
    city: 'Lahore',
    joined: '12 Nov 2026',
    status: 'Active',
    flagged: false,
  },
  {
    id: 2,
    name: 'Dr. Kamran Siddiqui',
    email: 'kamran.fake99@yahoo.com',
    role: 'Doctor',
    city: 'Multan',
    joined: '26 Dec 2026',
    status: 'Flagged',
    flagged: true,
    reason: 'Duplicate PMC license number detected',
  },
  {
    id: 3,
    name: 'Zainab Malik',
    email: 'zainab.m@hotmail.com',
    role: 'Patient',
    city: 'Islamabad',
    joined: '04 Oct 2026',
    status: 'Active',
    flagged: false,
  },
  {
    id: 4,
    name: 'Ali Raza (Fake Profile)',
    email: 'spam.user12@tempmail.com',
    role: 'Patient',
    city: 'Karachi',
    joined: '27 Dec 2026',
    status: 'Blocked',
    flagged: true,
    reason: 'Multiple failed OTP & spam requests',
  },
  {
    id: 5,
    name: 'Dr. Ayesha Noor',
    email: 'dr.ayeshanoor@hbcare.pk',
    role: 'Doctor',
    city: 'Rawalpindi',
    joined: '19 Sep 2026',
    status: 'Active',
    flagged: false,
  },
];

export default function AccountsSecurity() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleBlock = (id) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        const nextStatus = acc.status === 'Blocked' ? 'Active' : 'Blocked';
        showToast(`${acc.name} is now ${nextStatus}.`);
        return { ...acc, status: nextStatus, flagged: nextStatus === 'Blocked' };
      })
    );
  };

  const deleteAccount = (id) => {
    const target = accounts.find((a) => a.id === id);
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    showToast(`${target.name} permanently deleted.`);
  };

  const filtered = accounts.filter((acc) => {
    const matchesSearch =
      acc.name.toLowerCase().includes(search.toLowerCase()) ||
      acc.email.toLowerCase().includes(search.toLowerCase()) ||
      acc.city.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || acc.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const activeCount = accounts.filter((a) => a.status === 'Active').length;
  const flaggedCount = accounts.filter((a) => a.status === 'Flagged').length;
  const blockedCount = accounts.filter((a) => a.status === 'Blocked').length;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="Accounts & Security"
        subtitle="Moderate patients and doctors, block or delete fake accounts "
      />

      <main className="p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-hb-indigo text-white text-sm px-4 py-3 rounded-xl shadow-lg">
            {toast}
          </div>
        )}

        {/* Quick Summary Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Active Accounts</p>
              <p className="text-2xl font-bold text-hb-text mt-1">{activeCount}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-indigoSoft text-hb-indigo flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Flagged for Review</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{flaggedCount}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Blocked Accounts</p>
              <p className="text-2xl font-bold text-hb-sos mt-1">{blockedCount}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-roseSoft text-hb-sos flex items-center justify-center">
              <Ban className="w-5 h-5" />
            </span>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-hb-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or city..."
                className="pl-9 pr-4 py-2 w-72 text-sm bg-hb-bg border border-gray-200 rounded-xl focus:outline-none focus:border-hb-indigo"
              />
            </div>

            <div className="flex items-center gap-2">
              {['All', 'Patient', 'Doctor'].map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    roleFilter === role
                      ? 'bg-hb-indigo text-white'
                      : 'bg-hb-bg text-hb-muted hover:text-hb-text'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Accounts Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 px-4">Role & City</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-hb-muted">
                      No matching accounts found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((acc) => (
                    <tr key={acc.id} className="hover:bg-hb-bg/60 transition">
                      <td className="py-4 pr-4">
                        <p className="font-semibold text-hb-text">{acc.name}</p>
                        <p className="text-xs text-hb-muted">{acc.email}</p>
                        {acc.reason && (
                          <p className="text-[11px] text-hb-sos mt-0.5 font-medium">
                            Flag: {acc.reason}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded bg-hb-indigoSoft text-hb-indigo mr-2">
                          {acc.role}
                        </span>
                        <span className="text-xs text-hb-muted">{acc.city}</span>
                      </td>
                      <td className="py-4 px-4 text-xs text-hb-muted">{acc.joined}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            acc.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : acc.status === 'Flagged'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-hb-roseSoft text-hb-sos'
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => toggleBlock(acc.id)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                              acc.status === 'Blocked'
                                ? 'bg-hb-indigo text-white hover:bg-hb-indigoDark'
                                : 'bg-hb-roseSoft text-hb-maroon hover:bg-red-100'
                            }`}
                          >
                            {acc.status === 'Blocked' ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" /> Block
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => deleteAccount(acc.id)}
                            title="Delete Account"
                            className="p-1.5 rounded-lg text-hb-muted hover:text-hb-sos hover:bg-hb-roseSoft transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}