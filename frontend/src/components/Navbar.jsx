import React, { useState } from 'react';
import {
  Sparkles,
  LogOut,
  RotateCcw,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { resetSeedData } from '../api/api.js';

export const Navbar = ({
  onOpenScanner,
  onOpenAuth,
  onRefreshData,
}) => {
  const { user, logout } = useAuth();
  const [resetting, setResetting] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleResetData = async () => {
    if (confirm('Reset database to pristine initial summit state?')) {
      setResetting(true);
      try {
        await resetSeedData();
        showToast('Database reset to fresh demo state!');
        if (onRefreshData) onRefreshData();
      } catch (err) {
        showToast('Reset failed: ' + err.message);
      } finally {
        setResetting(false);
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0c101b]/95 backdrop-blur-xl border-b border-slate-800/80 text-white">
      {/* Dynamic Toast banner */}
      {toastMsg && (
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-white text-xs font-semibold py-1 px-4 text-center tracking-wide animate-fade-in flex items-center justify-center gap-1.5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-indigo-400/30">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white font-['Outfit']">
                EventPulse<span className="text-indigo-400">.ai</span>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* User Profile & Auth Controls */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-slate-200 leading-none">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {user.role} {user.role === 'Speaker' ? `(${user.status})` : ''}
                  </span>
                </div>

                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
            )}

            {/* Reset Demo Data Button */}
            <button
              onClick={handleResetData}
              disabled={resetting}
              title="Reset Demo Data to Initial State"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors cursor-pointer"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
