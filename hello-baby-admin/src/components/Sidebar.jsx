import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ShieldCheck,
  Users,
  Star,
  Wallet,
  BookOpen,
  AlertTriangle,
  Activity,
  LogOut,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutGrid },
  { to: '/doctor-verification', label: 'Doctor Verification', icon: ShieldCheck, badge: 12 },
  { to: '/accounts-security', label: 'Accounts & Security', icon: Users },
  { to: '/reviews-ratings', label: 'Reviews & Ratings', icon: Star },
  { to: '/finance-payouts', label: 'Finance & Payouts', icon: Wallet },
  { to: '/rag-knowledge-base', label: 'RAG Knowledge Base', icon: BookOpen },
  { to: '/disputes-sos', label: 'Disputes & SOS', icon: AlertTriangle, badge: 3, badgeAlert: true },
  { to: '/system-logs', label: 'System Logs', icon: Activity },
];

export default function Sidebar({ onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-hb-sidebar border-r border-gray-200 flex flex-col min-h-screen shrink-0">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3">
        <img
          src="/logo.png"
          alt="Hello Baby Logo"
          className="w-11 h-11 object-contain shrink-0"
        />
        <div>
          <h1 className="font-bold text-hb-text text-lg leading-tight">Hello Baby</h1>
          <p className="text-xs text-hb-muted">Admin Portal</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map(({ to, label, icon: Icon, badge, badgeAlert }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-hb-indigo text-white shadow-sm'
                  : 'text-hb-text/80 hover:bg-white/70 hover:text-hb-text'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-hb-muted'}`} />
                  {label}
                </span>
                {badge && (
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : badgeAlert
                        ? 'bg-hb-roseSoft text-hb-sos'
                        : 'bg-white text-hb-text'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Profile Card */}
      <div className="p-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-hb-indigo text-white flex items-center justify-center text-xs font-bold">
            AT
          </div>
          <div>
            <p className="text-sm font-semibold text-hb-text leading-tight">Ayesha Tariq</p>
            <p className="text-xs text-hb-muted">Super Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Logout"
          className="p-1.5 text-hb-muted hover:text-hb-sos rounded-lg hover:bg-white/70 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}