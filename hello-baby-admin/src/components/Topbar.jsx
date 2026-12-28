import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Topbar({
  title = 'Admin Dashboard',
  subtitle = 'Platform overview, care packages, and urgent queues',
}) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-xl sm:text-2xl font-bold text-hb-text">{title}</h2>
        <p className="text-xs sm:text-sm text-hb-muted">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] sm:flex-initial">
          <Search className="w-4 h-4 text-hb-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search doctors, patients, SOS"
            className="w-full sm:w-64 pl-9 pr-4 py-2 text-sm bg-hb-bg border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-hb-indigo/20 focus:border-hb-indigo"
          />
        </div>

        {/* Active SOS Pill */}
        <Link
          to="/disputes-sos"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-hb-roseSoft text-hb-sos text-xs font-semibold hover:bg-red-100 transition whitespace-nowrap shrink-0"
        >
          <span className="w-2 h-2 rounded-full bg-hb-sos animate-pulse shrink-0" />
          <span>2 Active SOS</span>
        </Link>
      </div>
    </header>
  );
}