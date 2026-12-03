import { Database, Home, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import type { UserDTO } from '../types/ptm';

interface NavbarProps {
  currentUser: UserDTO;
  onLogout: () => void;
  onGoHome: () => void;
  onOpenAdminPanel: () => void;
  isOnBoard: boolean;
}

export function Navbar({
  currentUser,
  onLogout,
  onGoHome,
  onOpenAdminPanel,
  isOnBoard,
}: NavbarProps) {
  const isAdmin = currentUser.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-40 h-[72px] bg-[#13294B] text-white border-b-[3px] border-[#B46A28] shadow-md">
      <div className="max-w-[1600px] mx-auto h-full px-4 sm:px-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left Zone: Navigation spacer / Home */}
        <div className="flex items-center justify-start">
          {isOnBoard && (
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">All Boards</span>
            </button>
          )}
        </div>

        {/* Center Zone: Centered Oval 10T Logo + Highlighted P T M Title */}
        <button
          onClick={onGoHome}
          className="flex items-center justify-center gap-3 text-left group focus:outline-none"
          title="Return to Battalion Dashboard"
        >
          <div className="w-[39px] h-[56px] rounded-[50%] bg-white p-1 shadow-md ring-2 ring-[#B46A28] overflow-hidden shrink-0 flex items-center justify-center">
            <img
              src="/assets/10t-logo.jpeg"
              alt="10 Telangana Battalion NCC Crest"
              className="w-full h-full object-contain rounded-[50%]"
            />
          </div>
          <div className="leading-tight text-center sm:text-left">
            <div className="text-sm sm:text-lg font-bold tracking-tight text-white group-hover:text-sky-100 transition-colors whitespace-nowrap">
              <span className="text-[#F59E0B] font-extrabold">P</span>adhiOrugallu{' '}
              <span className="text-[#F59E0B] font-extrabold">T</span>ask{' '}
              <span className="text-[#F59E0B] font-extrabold">M</span>anager
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-amber-200/90 tracking-wide">
              10 Telangana Battalion NCC, Warangal
            </div>
          </div>
        </button>

        {/* Right Zone: Admin Panel, Logged-in User & Logout */}
        <div className="flex items-center justify-end gap-2 sm:gap-2.5">
          {isAdmin && (
            <button
              onClick={onOpenAdminPanel}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold bg-[#B46A28] hover:bg-[#9c5a20] text-white shadow-sm transition-colors"
              title="Manage Master Data & Battalion Users"
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Admin Console</span>
              <span className="lg:hidden">Admin</span>
            </button>
          )}

          <div className="hidden md:flex items-center gap-2 bg-white/10 rounded-lg px-2.5 py-1 border border-white/15">
            {isAdmin ? (
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <UserIcon className="w-4 h-4 text-sky-300 shrink-0" />
            )}
            <div className="leading-none">
              <div className="text-[11px] font-bold text-white truncate max-w-[130px]">
                {currentUser.fullName || currentUser.displayName}
              </div>
              <div className="text-[10px] font-semibold text-amber-200/90 uppercase">
                {currentUser.role}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-white/10 hover:bg-[#C8102E] text-white transition-colors"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
