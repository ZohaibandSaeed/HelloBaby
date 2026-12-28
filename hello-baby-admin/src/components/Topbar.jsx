import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Topbar({ title = 'Admin Dashboard', subtitle = 'Platform overview, care packages, and urgent queues' }) {
  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-hb-text">{title}</h2>
        <p className="text-sm text-hb-muted">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-hb-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search doctors, patients, SOS"
            className="pl-9 pr-4 py-2 w-64 text-sm bg-hb-bg border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-hb-indigo/20 focus:border-hb-indigo"
          />
        </div>

        {/* Active SOS Pill */}
        <Link
          to="/disputes-sos"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-hb-roseSoft text-hb-sos text-xs font-semibold hover:bg-red-100 transition"
        >
          <span className="w-2 h-2 rounded-full bg-hb-sos animate-pulse" />
          <span>SOS</span>
          <span>2 Active SOS</span>
        </Link>
      </div>
    </header>
  );
}