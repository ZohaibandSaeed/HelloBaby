import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Overview from './pages/Overview';
import DoctorVerification from './pages/DoctorVerification';
import AccountsSecurity from './pages/AccountsSecurity';
import ReviewsRatings from './pages/ReviewsRatings';
import FinancePayouts from './pages/FinancePayouts';
import RagKnowledgeBase from './pages/RagKnowledgeBase';
import DisputesSos from './pages/DisputesSos';
import SystemLogs from './pages/SystemLogs';

function AdminLayout({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-hb-bg overflow-x-hidden">
      {/* Sidebar ko mobile state pass kar rahe hain */}
      <Sidebar
        onLogout={onLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Right Side Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar (sirf mobile/tablet par dikhega) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-gray-200 p-2 text-hb-text hover:bg-hb-sidebar"
              aria-label="Open menu"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <span className="text-base font-semibold text-hb-indigo">
              Hello Baby
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-w-0 flex-1 w-full">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/doctor-verification" element={<DoctorVerification />} />
            <Route path="/accounts-security" element={<AccountsSecurity />} />
            <Route path="/reviews-ratings" element={<ReviewsRatings />} />
            <Route path="/finance-payouts" element={<FinancePayouts />} />
            <Route path="/rag-knowledge-base" element={<RagKnowledgeBase />} />
            <Route path="/disputes-sos" element={<DisputesSos />} />
            <Route path="/system-logs" element={<SystemLogs />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={<Login onLogin={() => setIsAuthenticated(true)} />}
        />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <AdminLayout onLogout={() => setIsAuthenticated(false)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}