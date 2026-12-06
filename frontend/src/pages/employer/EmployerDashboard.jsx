import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Plus,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { DonutChart, HorizontalBarChart } from '../../components/Charts';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

export default function EmployerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getEmployerDashboard(), api.listEmployerApplications()])
      .then(([dash, apps]) => {
        setStats(dash);
        setRecentApps(apps.slice(0, 5));
      })
      .catch((err) => toast.error(err.message || 'Failed to load employer dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Employer Dashboard" subtitle="Loading your hiring overview...">
        <LoadingSpinner label="Loading metrics and applicant funnel..." />
      </DashboardLayout>
    );
  }

  const m = stats?.metrics || {};

  return (
    <DashboardLayout
      title={`Welcome, ${user?.company_name || user?.full_name}`}
      subtitle="Manage beginner-friendly opportunities, review student portfolios, and track applicants"
      actions={
        <Link
          to="/employer/opportunities?new=1"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs sm:text-sm font-bold shadow-glow hover:opacity-95"
        >
          <Plus className="w-4 h-4" />
          Post Opportunity
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Posted Opportunities',
              value: m.total_opportunities ?? 0,
              icon: Briefcase,
              color: 'bg-electric-500/10 text-electric-600',
              to: '/employer/opportunities',
            },
            {
              label: 'Total Applicants',
              value: m.total_applications ?? 0,
              icon: Users,
              color: 'bg-brandpurple-500/10 text-brandpurple-600',
              to: '/employer/applications',
            },
            {
              label: 'Pending Review',
              value: m.pending_review ?? 0,
              icon: Clock,
              color: 'bg-amber-100 text-amber-700',
              to: '/employer/applications',
            },
            {
              label: 'Shortlisted & Accepted',
              value: (m.shortlisted ?? 0) + (m.accepted ?? 0),
              icon: CheckCircle2,
              color: 'bg-emerald-100 text-emerald-700',
              to: '/employer/applications',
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

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-navy-900 mb-4">
              Applicant Pipeline Breakdown
            </h2>
            <DonutChart
              data={stats?.charts?.applicant_funnel || []}
              centerLabel="Applicants"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-navy-900 mb-4">
              Applicants per Opportunity
            </h2>
            <HorizontalBarChart
              data={stats?.charts?.applications_per_listing || []}
              emptyLabel="Post an opportunity to start receiving student applications."
            />
          </div>
        </div>

        {/* Recent Applicants */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-navy-900">Recent Applications</h2>
            <Link
              to="/employer/applications"
              className="text-xs font-bold text-electric-600 hover:underline"
            >
              Review all applicants
            </Link>
          </div>

          {recentApps.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No student applications received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentApps.map((app) => (
                <div
                  key={app.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-navy-900">
                      {app.student?.full_name}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        applied for {app.opportunity_title}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {(app.student?.skills || []).slice(0, 4).map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-electric-500/10 text-electric-600">
                      {app.status}
                    </span>
                    <Link
                      to="/employer/applications"
                      className="text-xs font-bold text-navy-900 hover:text-electric-600"
                    >
                      Inspect →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
