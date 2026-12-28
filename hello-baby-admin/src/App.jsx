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
  return (
    <div className="flex min-h-screen bg-hb-bg">
      <Sidebar onLogout={onLogout} />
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