import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hellobaby.com');
  const [password, setPassword] = useState('BabyCare@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    if (onLogin) onLogin({ email, remember });
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT PANEL: Branding + Custom SVG Illustration */}
      <div className="bg-[#ECEEF7] flex flex-col items-center justify-between px-8 py-12 lg:px-16">
        <div className="flex-1 flex flex-col items-center justify-center max-w-md w-full">
          {/* Logo Header */}
          <div className="flex items-center gap-4 mb-10">
            <img
              src="/logo.png"
              alt="Hello Baby Logo"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div>
              <h1 className="text-4xl font-bold text-[#1E1B3A] tracking-tight leading-none">
                Hello Baby
              </h1>
              <p className="text-sm text-[#5B5F7A] mt-2 font-medium">
                Administration & System Management
              </p>
            </div>
          </div>

          {/* Dashboard Analytics Illustration (Inline SVG) */}
          <svg
            viewBox="0 0 420 270"
            className="w-full max-w-[390px] h-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background soft blob */}
            <circle cx="215" cy="135" r="110" fill="#E3E6F4" />

            {/* Monitor Stand & Screen */}
            <rect x="180" y="212" width="60" height="24" rx="2" fill="#C7CBE0" />
            <rect x="148" y="232" width="124" height="7" rx="3.5" fill="#9CA2C0" />
            <rect
              x="95"
              y="72"
              width="230"
              height="142"
              rx="10"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2.5"
            />
            <rect x="95" y="72" width="230" height="22" rx="8" fill="#E4E7F5" />
            <circle cx="110" cy="83" r="3" fill="#B5B9D1" />
            <circle cx="121" cy="83" r="3" fill="#B5B9D1" />
            <circle cx="132" cy="83" r="3" fill="#B5B9D1" />

            {/* Inner Dashboard: Pie + Lines */}
            <circle cx="145" cy="118" r="14" fill="#E4E7F5" />
            <path d="M145 118 L145 104 A14 14 0 0 1 158 123 Z" fill="#8C90B5" />
            <path d="M145 118 L158 123 A14 14 0 0 1 135 128 Z" fill="#E7BCC4" />
            <rect x="172" y="109" width="44" height="5" rx="2.5" fill="#D5D8EA" />
            <rect x="172" y="120" width="32" height="5" rx="2.5" fill="#E4E7F5" />

            {/* Inner Dashboard: Area Wave Chart */}
            <rect x="115" y="142" width="190" height="56" rx="6" fill="#F8F9FD" stroke="#E2E5F3" />
            <path
              d="M122 184 Q150 156 178 172 T232 162 T296 148 L296 192 L122 192 Z"
              fill="#F5DADF"
              fillOpacity="0.65"
            />
            <path
              d="M122 184 Q150 156 178 172 T232 162 T296 148"
              stroke="#6D2337"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Floating Bar Chart Card (Top Right) */}
            <rect
              x="236"
              y="22"
              width="126"
              height="74"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <rect x="252" y="64" width="10" height="22" rx="2" fill="#B6BAD6" />
            <rect x="268" y="54" width="10" height="32" rx="2" fill="#9A9FC2" />
            <rect x="284" y="59" width="10" height="27" rx="2" fill="#C7CBE2" />
            <rect x="300" y="42" width="10" height="44" rx="2" fill="#353257" />
            <rect x="316" y="48" width="10" height="38" rx="2" fill="#8E93B8" />
            <rect x="332" y="34" width="10" height="52" rx="2" fill="#6D2337" />
            <path
              d="M255 58 L273 46 L290 52 L310 34 L336 28"
              stroke="#353257"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Floating User Badge (Top Left) */}
            <rect
              x="44"
              y="40"
              width="42"
              height="42"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <circle cx="65" cy="56" r="6" fill="#C9CDE4" stroke="#353257" strokeWidth="1.5" />
            <path
              d="M54 73 C54 67 76 67 76 73"
              stroke="#353257"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Heart Badge (Mid Left) */}
            <rect
              x="24"
              y="108"
              width="38"
              height="38"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <path
              d="M43 135C43 135 33 128.5 33 122C33 118.8 35.5 116.5 38.5 116.5C40.4 116.5 42.1 117.5 43 119C43.9 117.5 45.6 116.5 47.5 116.5C50.5 116.5 53 118.8 53 122C53 128.5 43 135 43 135Z"
              fill="#F5DADF"
              stroke="#6D2337"
              strokeWidth="1.6"
            />

            {/* Clipboard Checklist Card (Bottom Left) */}
            <rect
              x="52"
              y="156"
              width="78"
              height="94"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <rect x="74" y="149" width="34" height="12" rx="4" fill="#9A9FC2" stroke="#353257" strokeWidth="1.8" />
            <rect x="66" y="175" width="12" height="12" rx="3" fill="#F5DADF" />
            <path d="M69 181 L72 184 L76 178" stroke="#6D2337" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="84" y="179" width="34" height="4" rx="2" fill="#D5D8EA" />
            <rect x="66" y="198" width="12" height="12" rx="3" fill="#E4E7F5" />
            <path d="M69 204 L72 207 L76 201" stroke="#353257" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="84" y="202" width="30" height="4" rx="2" fill="#D5D8EA" />
            <rect x="66" y="221" width="12" height="12" rx="3" fill="#E4E7F5" />
            <path d="M69 227 L72 230 L76 224" stroke="#353257" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="84" y="225" width="26" height="4" rx="2" fill="#D5D8EA" />

            {/* Medical Plus Badge (Mid Right) */}
            <rect
              x="340"
              y="114"
              width="44"
              height="44"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <path
              d="M358 124 H366 V132 H374 V140 H366 V148 H358 V140 H350 V132 H358 Z"
              fill="#C7CBE2"
              stroke="#353257"
              strokeWidth="1.5"
            />

            {/* Calendar Card (Bottom Right) */}
            <rect
              x="252"
              y="174"
              width="112"
              height="76"
              rx="8"
              fill="#FFFFFF"
              stroke="#353257"
              strokeWidth="2"
            />
            <rect x="252" y="174" width="112" height="18" rx="6" fill="#C7CBE2" />
            <rect x="268" y="166" width="6" height="14" rx="3" fill="#353257" />
            <rect x="292" y="166" width="6" height="14" rx="3" fill="#353257" />
            <rect x="316" y="166" width="6" height="14" rx="3" fill="#353257" />
            <rect x="340" y="166" width="6" height="14" rx="3" fill="#353257" />
            {[0, 1, 2, 3, 4].map((col) =>
              [0, 1, 2].map((row) => (
                <rect
                  key={`${col}-${row}`}
                  x={264 + col * 19}
                  y={202 + row * 14}
                  width="11"
                  height="8"
                  rx="2"
                  fill={col === 2 && row === 1 ? '#F5DADF' : '#E4E7F5'}
                  stroke={col === 2 && row === 1 ? '#6D2337' : 'none'}
                  strokeWidth="1.2"
                />
              ))
            )}
          </svg>
        </div>

        <p className="text-xs font-medium text-[#5B5F7A] tracking-wide mt-8">
          Empowering Maternal &amp; Infant Healthcare Platform
        </p>
      </div>

      {/* RIGHT PANEL: Admin Sign In Card */}
      <div className="bg-[#F8F9FB] flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-lg shadow-slate-200/60 p-8 sm:p-10">
          {/* Top Pill */}
          <div className="flex justify-center mb-5">
            <span className="inline-block bg-[#E4E9F7] text-[#353257] text-xs font-semibold px-3.5 py-1 rounded-md">
              Admin Portal
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#1E1B3A]">
            Admin Sign In
          </h2>
          <p className="text-sm text-center text-[#6B7280] mt-1.5 mb-7">
            Manage doctors, patients, and platform operations
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="text-xs text-[#B92B27] bg-[#F3E6E9] border border-red-200 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div>
              <label className="block text-xs font-semibold text-[#1E1B3A] mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hellobaby.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm text-[#1E1B3A] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#353257]/20 focus:border-[#353257]"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-semibold text-[#1E1B3A] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm text-[#1E1B3A] bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#353257]/20 focus:border-[#353257]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#1E1B3A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => alert('Password reset link feature will be connected soon.')}
                className="text-xs font-semibold text-[#353257] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#353257] text-white text-sm font-semibold hover:bg-[#262340] transition shadow-sm cursor-pointer"
            >
              Sign In
            </button>

            {/* Remember this device */}
            <label className="flex items-center gap-2 text-xs text-[#6B7280] pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#353257] focus:ring-[#353257]"
              />
              Remember this device
            </label>
          </form>

          {/* Footer */}
          <div className="border-t border-gray-100 mt-7 pt-5 text-center text-[11px] text-[#6B7280]">
            Protected by Hello Baby Security · Need help?{' '}
            <button
              type="button"
              onClick={() => alert('Contact support@hellobaby.com')}
              className="font-semibold text-[#353257] hover:underline cursor-pointer"
            >
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}