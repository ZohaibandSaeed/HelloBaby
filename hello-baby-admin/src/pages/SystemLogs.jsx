import { useState } from 'react';
import {
  Activity,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  Search,
  Download,
  RefreshCw,
} from 'lucide-react';
import Topbar from '../components/Topbar';

const initialLogs = [
  {
    id: 'LOG-5092',
    type: 'Security',
    severity: 'Critical',
    event: 'Multiple Failed Login Attempts',
    actor: 'kamran.fake99@yahoo.com',
    ip: '182.185.114.22',
    time: '3m ago',
    details: '5 consecutive wrong password attempts. IP temporarily rate-limited.',
  },
  {
    id: 'LOG-5091',
    type: 'Error',
    severity: 'High',
    event: 'RAG Vector Query Timeout',
    actor: 'AI Subsystem (FastAPI)',
    ip: '10.0.14.8',
    time: '18m ago',
    details: 'Pinecone/PGVector response exceeded 2000ms threshold during peak traffic.',
  },
  {
    id: 'LOG-5090',
    type: 'Security',
    severity: 'Medium',
    event: 'Unauthorized Portal Route Blocked',
    actor: 'patient.demo@gmail.com',
    ip: '39.42.88.105',
    time: '42m ago',
    details: 'RBAC guard blocked access attempt to /api/admin/verifications.',
  },
  {
    id: 'LOG-5089',
    type: 'System',
    severity: 'Info',
    event: 'Automated PostgreSQL Backup Completed',
    actor: 'NeonDB Scheduler',
    ip: 'Internal',
    time: '2h ago',
    details: 'Daily encrypted snapshot stored successfully (AES-256).',
  },
  {
    id: 'LOG-5088',
    type: 'Security',
    severity: 'High',
    event: 'Invalid OTP Verification Code',
    actor: '+923009876543',
    ip: '119.152.34.9',
    time: '3h ago',
    details: 'Expired OTP token submitted 3 times during registration.',
  },
  {
    id: 'LOG-5087',
    type: 'Error',
    severity: 'Medium',
    event: 'SMS Gateway Delivery Delay',
    actor: 'Twilio Webhook',
    ip: 'External API',
    time: '5h ago',
    details: 'Retry succeeded on attempt #2 for appointment reminder.',
  },
];

export default function SystemLogs() {
  const [logs, setLogs] = useState(initialLogs);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('System and security logs refreshed.');
    }, 800);
  };

  const handleExportCSV = () => {
    const header = 'ID,Type,Severity,Event,Actor,IP,Time,Details\n';
    const rows = logs
      .map(
        (l) =>
          `"${l.id}","${l.type}","${l.severity}","${l.event}","${l.actor}","${l.ip}","${l.time}","${l.details}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hello-baby-system-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Logs exported as CSV.');
  };

  const filtered = logs.filter((l) => {
    const matchesType = typeFilter === 'All' || l.type === typeFilter;
    const matchesSearch =
      l.event.toLowerCase().includes(search.toLowerCase()) ||
      l.actor.toLowerCase().includes(search.toLowerCase()) ||
      l.ip.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const failedLogins = logs.filter((l) => l.type === 'Security').length;
  const errorCount = logs.filter((l) => l.type === 'Error').length;
  const healthyCount = logs.filter((l) => l.type === 'System').length;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Topbar
        title="System Logs"
        subtitle="Inspect system errors, RBAC blocks, and failed login attempts "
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
              <p className="text-xs font-medium text-hb-muted">Security & Login Events</p>
              <p className="text-2xl font-bold text-hb-sos mt-1">{failedLogins}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-hb-roseSoft text-hb-sos flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">System & API Errors</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{errorCount}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </span>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-hb-muted">Routine System Jobs</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{healthyCount}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </div>
        </section>

        {/* Controls + Logs Table */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-hb-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events, email, IP..."
                  className="pl-9 pr-4 py-2 w-64 text-sm bg-hb-bg border border-gray-200 rounded-xl focus:outline-none focus:border-hb-indigo"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {['All', 'Security', 'Error', 'System'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setTypeFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      typeFilter === tab
                        ? 'bg-hb-indigo text-white'
                        : 'bg-hb-bg text-hb-muted hover:text-hb-text'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Refresh & Export */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-hb-text hover:bg-gray-50 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-hb-indigo text-white text-xs font-semibold hover:bg-hb-indigoDark transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-medium text-hb-muted">
                  <th className="py-3 pr-4">Log ID & Event</th>
                  <th className="py-3 px-4">Actor & IP</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 pl-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-hb-muted">
                      No logs match your current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-hb-bg/60 transition">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-hb-indigo bg-hb-indigoSoft px-2 py-0.5 rounded">
                            {log.id}
                          </span>
                          <span className="font-semibold text-hb-text">{log.event}</span>
                        </div>
                        <p className="text-xs text-hb-muted mt-1">{log.details}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-xs font-medium text-hb-text">{log.actor}</p>
                        <p className="text-[11px] text-hb-muted font-mono">{log.ip}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            log.severity === 'Critical'
                              ? 'bg-hb-sos text-white'
                              : log.severity === 'High'
                              ? 'bg-hb-roseSoft text-hb-sos'
                              : log.severity === 'Medium'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {log.severity}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right text-xs text-hb-muted whitespace-nowrap">
                        {log.time}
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