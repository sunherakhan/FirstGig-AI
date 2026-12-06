import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, ClipboardList, Compass, DollarSign } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const STATUS_STYLE = {
  Applied: 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-brandpurple-500/10 text-brandpurple-700 border-brandpurple-500/20',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const STATUS_FILTERS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected'];

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    api
      .listMyApplications()
      .then(setApplications)
      .catch((err) => toast.error(err.message || 'Failed to load applications'))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    statusFilter === 'All'
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track real-time status updates from employers across every gig you applied to"
      actions={
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs font-bold shadow-glow"
        >
          <Compass className="w-4 h-4" />
          Find More Gigs
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => {
            const count =
              st === 'All'
                ? applications.length
                : applications.filter((a) => a.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  statusFilter === st
                    ? 'bg-navy-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your applications..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={statusFilter === 'All' ? 'No applications submitted yet' : `No "${statusFilter}" applications`}
            description="Discover AI-recommended beginner opportunities and submit your first application."
            action={
              <Link
                to="/student/recommendations"
                className="px-4 py-2 rounded-xl bg-electric-600 text-white text-sm font-bold"
              >
                View AI Recommendations
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-navy-900">{app.opportunity_title}</h3>
                    {app.is_demo && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brandpurple-500/10 text-brandpurple-700">
                        Demo Listing
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {app.company_name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                      {app.payment_details}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Deadline: {app.deadline}
                    </span>
                    <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                  </div>

                  {app.cover_note && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 mt-2">
                      <span className="font-bold text-navy-900">Your Note:</span> {app.cover_note}
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5">
                  <span
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border ${
                      STATUS_STYLE[app.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {app.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Updated {new Date(app.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
