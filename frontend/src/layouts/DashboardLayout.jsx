import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  ClipboardList,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../hooks/useAuth';

const STUDENT_NAV = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/opportunities', label: 'Explore Opportunities', icon: Compass },
  { to: '/student/recommendations', label: 'AI Recommendations', icon: Sparkles },
  { to: '/student/applications', label: 'My Applications', icon: ClipboardList },
  { to: '/student/portfolio', label: 'My Portfolio', icon: FolderGit2 },
  { to: '/student/profile', label: 'My Profile', icon: UserCircle2 },
];

const EMPLOYER_NAV = [
  { to: '/employer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employer/opportunities', label: 'Post & Manage Gigs', icon: Briefcase },
  { to: '/employer/applications', label: 'Applications', icon: Users },
  { to: '/employer/profile', label: 'Company Profile', icon: Building2 },
  { to: '/opportunities', label: 'Browse All Listings', icon: Compass },
];

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = role === 'employer' ? EMPLOYER_NAV : STUDENT_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-white/10">
        <Logo dark to="/" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Pill */}
      <div className="px-4 py-4 border-b border-white/10">
        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-electric-400">
            {role === 'employer' ? 'Employer Workspace' : 'Student Workspace'}
          </p>
          <p className="text-sm font-bold text-white truncate mt-0.5">{user?.full_name}</p>
          <p className="text-xs text-slate-400 truncate">
            {role === 'employer' ? user?.company_name : user?.college || user?.email}
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white shadow-glow'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-navy-950 border-r border-navy-800 sticky top-0 h-screen">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-navy-950 h-full z-10 shadow-2xl">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-navy-900 hover:bg-slate-100"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            {actions && <div className="flex items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
