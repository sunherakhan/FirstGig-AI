import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  FolderGit2,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { DonutChart, HorizontalBarChart, MatchGauge } from '../../components/Charts';
import LoadingSpinner from '../../components/LoadingSpinner';
import ApplyModal from '../../components/ApplyModal';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const STATUS_BADGES = {
  Applied: 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-brandpurple-500/10 text-brandpurple-700 border-brandpurple-500/20',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [stats, setStats] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyOpp, setApplyOpp] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [dashData, recData, appData, portData] = await Promise.all([
        api.getStudentDashboard(),
        api.getRecommendations(),
        api.listMyApplications(),
        api.listPortfolio(),
      ]);
      setStats(dashData);
      setRecommendations(recData);
      setApplications(appData);
      setPortfolio(portData);
    } catch (err) {
      toast.error(err.message || 'Failed to load student dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    refreshUser();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Student Dashboard" subtitle="Loading your personalized workspace...">
        <LoadingSpinner label="Calculating AI recommendations and stats..." />
      </DashboardLayout>
    );
  }

  const metrics = stats?.metrics || {};
  const completion = metrics.profile_completion ?? user?.profile_completion ?? 0;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.full_name?.split(' ')[0] || 'Student'}!`}
      subtitle={`${user?.education || 'Student'} • ${user?.college || 'FirstGig AI Learner'}`}
      actions={
        <Link
          to="/student/recommendations"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs sm:text-sm font-bold shadow-glow hover:opacity-95"
        >
          <Sparkles className="w-4 h-4" />
          View All AI Matches
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Profile Completion Banner */}
        <div className="bg-hero-gradient text-white rounded-2xl p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between gap-4 max-w-md">
              <span className="text-xs font-bold uppercase tracking-wider text-electric-400">
                Student Profile Completion
              </span>
              <span className="text-sm font-extrabold text-white">{completion}%</span>
            </div>
            <div className="w-full max-w-md h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric-400 to-brandpurple-500 transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="text-xs text-slate-300">
              {completion < 100
                ? 'Add more skills, a bio, and project links to boost your TF-IDF AI recommendation accuracy.'
                : 'Your profile is 100% complete — your AI recommendations are operating at peak accuracy.'}
            </p>
          </div>
          <Link
            to="/student/profile"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 text-xs font-bold hover:bg-slate-100 transition-colors"
          >
            <UserCircle2 className="w-4 h-4 text-electric-600" />
            {completion < 100 ? 'Complete Profile' : 'Edit Profile'}
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Available Opportunities',
              value: metrics.open_opportunities ?? 0,
              icon: Compass,
              color: 'text-electric-600 bg-electric-500/10',
              to: '/opportunities',
            },
            {
              label: 'Applied Opportunities',
              value: metrics.applications_count ?? 0,
              icon: ClipboardList,
              color: 'text-brandpurple-600 bg-brandpurple-500/10',
              to: '/student/applications',
            },
            {
              label: 'Shortlisted / Accepted',
              value: metrics.shortlisted_or_accepted ?? 0,
              icon: CheckCircle2,
              color: 'text-emerald-600 bg-emerald-500/10',
              to: '/student/applications',
            },
            {
              label: 'Portfolio Projects',
              value: metrics.portfolio_count ?? 0,
              icon: FolderGit2,
              color: 'text-sky-600 bg-sky-500/10',
              to: '/student/portfolio',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                to={kpi.to}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm card-hover block"
              >
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300" />
                </div>
                <p className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-3">
                  {kpi.value}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-0.5">{kpi.label}</p>
              </Link>
            );
          })}
        </div>

        {/* AI Top Recommendations + Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Top Recommended Opportunities */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brandpurple-600" />
                  Top AI Recommended Opportunities
                </h2>
                <p className="text-xs text-slate-500">
                  Ranked via Scikit-learn TF-IDF &amp; Cosine Similarity against your profile
                </p>
              </div>
              <Link
                to="/student/recommendations"
                className="text-xs font-bold text-electric-600 hover:underline shrink-0"
              >
                See full breakdown
              </Link>
            </div>

            <div className="space-y-3">
              {recommendations.slice(0, 4).map((rec) => (
                <div
                  key={rec.opportunity.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <MatchGauge score={rec.match_score} size={66} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-navy-900 truncate">
                          {rec.opportunity.title}
                        </h3>
                        {rec.opportunity.is_demo && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brandpurple-500/10 text-brandpurple-700">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rec.opportunity.employer?.company_name} • {rec.opportunity.payment_details}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {rec.matching_skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                          >
                            ✓ {s}
                          </span>
                        ))}
                        {rec.missing_skills.slice(0, 2).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200"
                          >
                            + Learn {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex sm:flex-col items-end justify-end gap-2">
                    {rec.opportunity.has_applied ? (
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        {rec.opportunity.application_status || 'Applied'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setApplyOpp(rec.opportunity)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs font-bold hover:opacity-95"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Analytics Charts */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-navy-900 mb-4">
                Application Status Overview
              </h2>
              <DonutChart
                data={stats?.charts?.application_statuses || []}
                centerLabel="Applied"
              />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
              <h2 className="text-base font-extrabold text-navy-900 mb-4">
                Open Gigs by Category
              </h2>
              <HorizontalBarChart data={stats?.charts?.opportunity_categories || []} />
            </div>
          </div>
        </div>

        {/* Bottom Grid: Recent Applications, Skills Overview, Portfolio Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Applied Opportunities */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-navy-900">Recent Applications</h2>
              <Link to="/student/applications" className="text-xs font-bold text-electric-600 hover:underline">
                View all
              </Link>
            </div>
            {applications.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                No applications yet. Explore AI recommendations to submit your first one!
              </p>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-navy-900 truncate">
                        {app.opportunity_title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{app.company_name}</p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        STATUS_BADGES[app.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skills Overview */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-navy-900">Skills Overview</h2>
              <Link to="/student/profile" className="text-xs font-bold text-electric-600 hover:underline">
                Update skills
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {(user?.skills || []).length > 0 ? (
                user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-electric-500/10 text-electric-600 border border-electric-500/20"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">No skills added yet.</p>
              )}
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-500 mb-2">Interests</p>
              <div className="flex flex-wrap gap-1.5">
                {(user?.interests || []).map((interest) => (
                  <span
                    key={interest}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brandpurple-500/10 text-brandpurple-700"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Portfolio Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-navy-900">Portfolio Summary</h2>
              <Link to="/student/portfolio" className="text-xs font-bold text-electric-600 hover:underline">
                Manage
              </Link>
            </div>
            {portfolio.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">
                Add class projects, GitHub links, or certificates to stand out to employers.
              </p>
            ) : (
              <div className="space-y-3">
                {portfolio.slice(0, 3).map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                    <p className="text-xs font-bold text-navy-900 truncate">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {item.technologies?.join(' • ') || item.completion_date}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ApplyModal
        opportunity={applyOpp}
        isOpen={Boolean(applyOpp)}
        onClose={() => setApplyOpp(null)}
        onSuccess={() => loadDashboard()}
      />
    </DashboardLayout>
  );
}
