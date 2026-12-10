import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, GraduationCap, LogIn, Sparkles } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, isAuthenticated, role: currentRole, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const submitCredentials = async (creds) => {
    setSubmitting(true);
    try {
      const res = await login(creds);
      toast.success(`Welcome back, ${res.user.full_name}!`);
      navigate(res.role === 'employer' ? '/employer/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCredentials({ email, password, role });
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-soft p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              Sign In to FirstGig AI
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Access your personalized AI matches, applications, or employer portal.
            </p>
          </div>

          {isAuthenticated && (
            <div className="mb-6 p-4 rounded-2xl bg-electric-500/10 border border-electric-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-navy-900">
                Signed in as <strong>{user?.full_name}</strong> ({currentRole}).
              </span>
              <Link
                to={currentRole === 'employer' ? '/employer/dashboard' : '/student/dashboard'}
                className="px-3.5 py-1.5 rounded-xl bg-navy-900 text-white font-bold hover:bg-navy-800"
              >
                Open Dashboard
              </Link>
            </div>
          )}

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 mb-6">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                role === 'student'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-electric-600" />
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                role === 'employer'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-brandpurple-600" />
              Employer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30 focus:border-electric-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30 focus:border-electric-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white font-bold text-sm shadow-glow hover:opacity-95 transition-opacity disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Signing In...' : `Sign In as ${role === 'student' ? 'Student' : 'Employer'}`}
            </button>
          </form>

          <p className="text-sm text-slate-600 text-center mt-6">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-electric-600 hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        {/* Quick Demo Access Box */}
        <div className="lg:col-span-5 bg-navy-950 text-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-electric-400 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            Instant Demo Accounts
          </div>
          <h2 className="text-xl font-extrabold">Explore With Pre-Seeded Demo Profiles</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Want to inspect the TF-IDF AI matching or Employer Applicant Manager right away?
            Sign in with one click using our seeded demo accounts (password: <code className="text-electric-400">Demo@1234</code>).
          </p>

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                submitCredentials({
                  email: 'aarav@student.demo',
                  password: 'Demo@1234',
                  role: 'student',
                })
              }
              className="w-full text-left p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
            >
              <p className="text-sm font-bold text-white">Demo Student: Aarav Sharma</p>
              <p className="text-xs text-slate-300 mt-0.5">
                Skills: Python, Machine Learning, SQL, Git, Pandas
              </p>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                submitCredentials({
                  email: 'maya@student.demo',
                  password: 'Demo@1234',
                  role: 'student',
                })
              }
              className="w-full text-left p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
            >
              <p className="text-sm font-bold text-white">Demo Student: Maya Lin</p>
              <p className="text-xs text-slate-300 mt-0.5">
                Skills: React, JavaScript, Tailwind CSS, Figma
              </p>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                submitCredentials({
                  email: 'elena@novatech.demo',
                  password: 'Demo@1234',
                  role: 'employer',
                })
              }
              className="w-full text-left p-3.5 rounded-2xl bg-brandpurple-600/30 hover:bg-brandpurple-600/45 border border-brandpurple-500/40 transition-colors"
            >
              <p className="text-sm font-bold text-white">Demo Employer: NovaTech Labs</p>
              <p className="text-xs text-purple-200 mt-0.5">
                Post gigs, view applicant portfolios &amp; update statuses
              </p>
            </button>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
