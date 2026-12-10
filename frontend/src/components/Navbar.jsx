import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Sparkles, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../hooks/useAuth';

export default function Navbar({ transparent = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath = role === 'employer' ? '/employer/dashboard' : '/student/dashboard';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      transparent
        ? isActive
          ? 'text-white'
          : 'text-slate-300 hover:text-white'
        : isActive
        ? 'text-electric-600'
        : 'text-slate-600 hover:text-navy-900'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        transparent
          ? 'bg-navy-950/85 border-white/10'
          : 'bg-white/90 border-slate-200/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Logo dark={transparent} />

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/opportunities" className={navLinkClass}>
            Explore Opportunities
          </NavLink>
          <Link
            to="/#how-it-works"
            className={`text-sm font-semibold transition-colors ${
              transparent ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            How It Works
          </Link>
          <Link
            to="/#ai-matching"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              transparent ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-brandpurple-500" />
            AI Engine
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user?.full_name?.split(' ')[0]}'s Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                  transparent
                    ? 'border-white/15 text-slate-200 hover:bg-white/10'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  transparent
                    ? 'text-slate-200 hover:text-white hover:bg-white/10'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`md:hidden p-2 rounded-xl ${
            transparent ? 'text-white hover:bg-white/10' : 'text-navy-900 hover:bg-slate-100'
          }`}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className={`md:hidden border-t px-4 py-4 space-y-3 ${
            transparent
              ? 'bg-navy-950 border-white/10 text-white'
              : 'bg-white border-slate-200 text-navy-900'
          }`}
        >
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold"
          >
            Home
          </Link>
          <Link
            to="/opportunities"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold"
          >
            Explore Opportunities
          </Link>
          <Link
            to="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold"
          >
            How It Works
          </Link>
          <div className="pt-2 border-t border-slate-700/20 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-semibold"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl border border-slate-300/30 text-sm font-semibold"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-slate-300/30 text-sm font-semibold"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
