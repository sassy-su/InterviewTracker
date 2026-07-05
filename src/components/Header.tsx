import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Code2, LayoutDashboard, User, LogIn, LogOut, Code, Award } from 'lucide-react';

interface HeaderProps {
  currentView: string;
  setView: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, setView }) => {
  const { user, profile, signInWithGoogle, signOutUser, getStats } = useAuth();
  const stats = user ? getStats() : null;

  return (
    <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-6 py-3 transition-all duration-150 ease-out">
      <div className="max-w-7xl mx-auto w-full">
        {/* DESKTOP HEADER (Visible at md and above) */}
        <div className="hidden md:flex justify-between items-center h-11">
          {/* Brand logo zone */}
          <div 
            className="flex items-center gap-3 cursor-pointer group h-11" 
            onClick={() => setView('problems')}
            id="header-desktop-logo"
          >
            <div className="relative">
              <div className="relative h-11 w-11 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-300 transition-all duration-150 ease-out group-hover:border-slate-700 group-hover:scale-105 shadow-sm">
                <Code className="w-5.5 h-5.5 group-hover:rotate-6 transition-transform duration-150 ease-out" />
              </div>
            </div>
            <div className="select-none">
              <h1 className="font-sans font-black text-base tracking-tight text-white flex items-center leading-none">
                Interview<span className="text-slate-300 font-bold">Track</span>
              </h1>
              <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase font-bold mt-1 leading-none">SANDBOX SYSTEM</p>
            </div>
          </div>

          {/* Main navigation controls */}
          <nav className="flex items-center bg-slate-900/50 p-1 rounded-2xl border border-slate-800/50">
            {user && (
              <>
                <button
                  id="nav-desktop-dashboard"
                  onClick={() => setView('dashboard')}
                  className={`flex items-center gap-2 h-11 px-5 rounded-2xl text-xs font-mono font-bold tracking-wider uppercase transition-all duration-150 ease-out cursor-pointer ${
                    currentView === 'dashboard'
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>

                <button
                  id="nav-desktop-problems"
                  onClick={() => setView('problems')}
                  className={`flex items-center gap-2 h-11 px-5 rounded-2xl text-xs font-mono font-bold tracking-wider uppercase transition-all duration-150 ease-out cursor-pointer ${
                    currentView === 'problems'
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                  }`}
                >
                  <Code2 className="w-4 h-4" />
                  <span>Problems</span>
                </button>

                <button
                  id="nav-desktop-profile"
                  onClick={() => setView('profile')}
                  className={`flex items-center gap-2 h-11 px-5 rounded-2xl text-xs font-mono font-bold tracking-wider uppercase transition-all duration-150 ease-out cursor-pointer ${
                    currentView === 'profile'
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </button>
              </>
            )}
          </nav>

          {/* User Session Area */}
          <div className="flex items-center gap-4">
            {user && stats && (
              <div className="flex items-center gap-2 bg-slate-900/80 border border-slate-800/60 px-4 h-11 rounded-2xl text-xs font-mono">
                <Award className="w-4 h-4 text-indigo-400" />
                <span className="text-slate-400 font-bold">PROGRESS:</span>
                <span className="text-indigo-400 font-black">{stats.totalSolved}</span>
                <span className="text-slate-600">/</span>
                <span className="text-slate-400 font-bold">150</span>
              </div>
            )}

            {user && profile ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-850 h-11">
                <div className="flex flex-col items-end select-none">
                  <span className="text-xs font-bold text-slate-200">{profile.displayName}</span>
                  <span className="text-[9px] text-slate-500 font-mono tracking-wide">{profile.email}</span>
                </div>
                <img
                  src={profile.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80'}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-2xl border border-slate-850 shadow-md cursor-pointer hover:border-slate-700 transition-all duration-150 ease-out"
                  onClick={() => setView('profile')}
                />
                <button
                  id="signout-desktop"
                  onClick={signOutUser}
                  title="Sign Out"
                  className="h-11 w-11 flex items-center justify-center rounded-2xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-150 ease-out cursor-pointer"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <button
                id="login-desktop"
                onClick={signInWithGoogle}
                className="h-11 px-6 rounded-2xl text-xs font-black font-mono tracking-wider text-white bg-gradient-to-r from-indigo-500 via-indigo-400 to-blue-500 hover:from-indigo-400 hover:to-blue-400 active:scale-95 transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer uppercase shadow-md"
              >
                <LogIn className="w-4 h-4" />
                <span>DEVELOPER LOGIN</span>
              </button>
            )}
          </div>
        </div>

        {/* COMPACT MOBILE HEADER (Visible below md) */}
        <div className="flex md:hidden justify-between items-center h-11">
          {/* Brand logo zone */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer group h-11" 
            onClick={() => setView('problems')}
            id="header-mobile-logo"
          >
            <div className="relative">
              <div className="relative h-11 w-11 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-300 transition-all duration-150 ease-out group-hover:border-slate-700 group-hover:scale-105 shadow-sm">
                <Code className="w-5.5 h-5.5" />
              </div>
            </div>
            <div className="select-none">
              <h1 className="font-sans font-black text-sm tracking-tight text-white leading-none">
                Interview<span className="text-slate-300 font-bold">Track</span>
              </h1>
            </div>
          </div>

          {/* Main navigation controls */}
          {user && (
            <nav className="flex items-center bg-slate-900/50 p-1 rounded-2xl border border-slate-800/50">
              <button
                id="nav-mobile-dashboard"
                onClick={() => setView('dashboard')}
                title="Dashboard"
                className={`flex items-center justify-center h-11 w-11 rounded-2xl transition-all duration-150 ease-out cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                }`}
              >
                <LayoutDashboard className="w-4.5 h-4.5" />
              </button>

              <button
                id="nav-mobile-problems"
                onClick={() => setView('problems')}
                title="Problems"
                className={`flex items-center justify-center h-11 w-11 rounded-2xl transition-all duration-150 ease-out cursor-pointer ${
                  currentView === 'problems'
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                }`}
              >
                <Code2 className="w-4.5 h-4.5" />
              </button>

              <button
                id="nav-mobile-profile"
                onClick={() => setView('profile')}
                title="Profile"
                className={`flex items-center justify-center h-11 w-11 rounded-2xl transition-all duration-150 ease-out cursor-pointer ${
                  currentView === 'profile'
                    ? 'bg-slate-800 text-indigo-400 border border-slate-700/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
                }`}
              >
                <User className="w-4.5 h-4.5" />
              </button>
            </nav>
          )}

          {/* User Session Area */}
          <div className="flex items-center">
            {user && profile ? (
              <div className="flex items-center gap-1.5 pl-1.5 h-11">
                <img
                  src={profile.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80'}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-2xl border border-slate-850 shadow-md cursor-pointer hover:border-slate-700 transition-all duration-150 ease-out"
                  onClick={() => setView('profile')}
                />
              </div>
            ) : (
              <button
                id="login-mobile"
                onClick={signInWithGoogle}
                className="h-11 w-11 rounded-2xl text-white bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 active:scale-95 transition-all duration-150 ease-out flex items-center justify-center cursor-pointer shadow-md"
                title="Sign In"
              >
                <LogIn className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
