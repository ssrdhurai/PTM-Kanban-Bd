import { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, User as UserIcon } from 'lucide-react';
import { api } from '../api/client';
import type { UserDTO } from '../types/ptm';

interface LoginPageProps {
  onLoginSuccess: (token: string, user: UserDTO) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.login(username.trim(), password);
      onLoginSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#13294B] via-[#173561] to-[#0d1f3a] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border-t-4 border-[#B46A28]">
        {/* Header Branding */}
        <div className="bg-[#13294B] px-6 py-7 text-center border-b-2 border-[#B46A28]">
          <div className="w-[55px] h-[80px] mx-auto rounded-[50%] bg-white p-[5px] shadow-lg ring-2 ring-[#B46A28] overflow-hidden flex items-center justify-center mb-3">
            <img
              src="/assets/10t-logo.jpeg"
              alt="10 Telangana Battalion NCC Crest"
              className="w-full h-full object-contain rounded-[50%]"
            />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            <span className="text-[#F59E0B] font-extrabold">P</span>adhiOrugallu{' '}
            <span className="text-[#F59E0B] font-extrabold">T</span>ask{' '}
            <span className="text-[#F59E0B] font-extrabold">M</span>anager
          </h1>
          <p className="text-xs font-medium text-amber-200/90 mt-1">
            10 Telangana Battalion NCC, Warangal
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
              Battalion Username
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., co10tbnncc or staff10t"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-9 pr-10 py-2.5 text-sm border border-[#D8E0EA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0072CE]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#13294B]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs font-semibold text-[#C8102E] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-[#13294B] hover:bg-[#1e3d6f] text-white text-sm font-bold shadow-md transition-colors disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Sign In to 10T PTM'}
          </button>

          {/* Quick Demo Credentials */}
          <div className="pt-3 border-t border-[#D8E0EA]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2 text-center">
              Quick Battalion Credentials
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('co10tbnncc', 'Admin@10T')}
                className="px-3 py-2 rounded-md border border-[#B46A28]/50 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-[#92400E] flex flex-col items-center"
              >
                <span className="inline-flex items-center gap-1 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin
                </span>
                <span className="text-[10px] opacity-80">co10tbnncc</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('staff10t', 'Staff@10T')}
                className="px-3 py-2 rounded-md border border-[#D8E0EA] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#13294B] flex flex-col items-center"
              >
                <span className="inline-flex items-center gap-1 font-bold">
                  <UserIcon className="w-3.5 h-3.5" /> User
                </span>
                <span className="text-[10px] opacity-80">staff10t</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
