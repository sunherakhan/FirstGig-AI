import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ExternalLink,
  FolderGit2,
  Github,
  GraduationCap,
  Mail,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { api, normalizeExternalUrl } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected'];

const STATUS_BADGE = {
  Applied: 'bg-sky-50 text-sky-700 border-sky-200',
  'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-brandpurple-500/10 text-brandpurple-700 border-brandpurple-500/20',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function EmployerApplications() {
  const [searchParams] = useSearchParams();
  const initialOppId = searchParams.get('opp') || '';

  const [opportunities, setOpportunities] = useState([]);
  const [selectedOppId, setSelectedOppId] = useState(initialOppId);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [inspectProfile, setInspectProfile] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  const { toast } = useToast();

  const loadData = async (oppFilter = selectedOppId) => {
    setLoading(true);
    try {
      const [opps, apps] = await Promise.all([
        api.listMyOpportunities(),
        api.listEmployerApplications(oppFilter || undefined),
      ]);
      setOpportunities(opps);
      setApplications(apps);
    } catch (err) {
      toast.error(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedOppId(searchParams.get('opp') || '');
  }, [searchParams]);

  useEffect(() => {
    loadData(selectedOppId);
  }, [selectedOppId]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const updated = await api.updateApplicationStatus(applicationId, newStatus);
      setApplications((prev) =>
        prev.map((a) => (a.id === applicationId ? updated : a))
      );
      toast.success(`Application status updated to "${newStatus}".`);
    } catch (err) {
      toast.error(err.message || 'Could not update status');
    }
  };

  const openStudentProfile = async (studentId) => {
    setInspectLoading(true);
    setInspectProfile({ loading: true });
    try {
      const data = await api.getStudentPublicProfile(studentId);
      setInspectProfile(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load applicant profile');
      setInspectProfile(null);
    } finally {
      setInspectLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Applications & Applicant Review"
      subtitle="Review student skills, inspect portfolios, and update hiring statuses"
    >
      <div className="space-y-5">
        {/* Opportunity Filter */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs font-bold text-slate-600">
            Showing {applications.length} application{applications.length === 1 ? '' : 's'}
          </p>
          <select
            value={selectedOppId}
            onChange={(e) => setSelectedOppId(e.target.value)}
            aria-label="Filter applications by opportunity"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-navy-900"
          >
            <option value="">All Posted Opportunities</option>
            {opportunities.map((opp) => (
              <option key={opp.id} value={opp.id}>
                {opp.title} ({opp.applicants_count})
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading student applications..." />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applications to review yet"
            description="Once students apply to your opportunities, their profiles, skills, and portfolios will appear here."
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => {
              const st = app.student || {};
              return (
                <div
                  key={app.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold text-navy-900">{st.full_name}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            STATUS_BADGE[app.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        Applied for <span className="font-bold text-navy-900">{app.opportunity_title}</span> •{' '}
                        {st.education} at {st.college} • {st.availability}
                      </p>

                      {/* Skills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(st.skills || []).map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-electric-500/10 text-electric-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {app.cover_note && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 mt-2">
                          <span className="font-bold text-navy-900">Applicant Note: </span>
                          {app.cover_note}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openStudentProfile(app.student_id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-navy-900 hover:bg-slate-50"
                      >
                        <UserCheck className="w-4 h-4 text-electric-600" />
                        View Profile &amp; Portfolio
                      </button>

                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-bold text-slate-500">Status:</label>
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          aria-label={`Update status for ${st.full_name}`}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-navy-900 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                        >
                          {STATUSES.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Applicant Profile + Portfolio Modal */}
      <Modal
        isOpen={Boolean(inspectProfile)}
        onClose={() => setInspectProfile(null)}
        title={inspectProfile?.student?.full_name || 'Applicant Profile'}
        subtitle={
          inspectProfile?.student
            ? `${inspectProfile.student.education} • ${inspectProfile.student.college}`
            : ''
        }
      >
        {inspectLoading || !inspectProfile?.student ? (
          <LoadingSpinner label="Loading student profile and portfolio..." />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Mail className="w-4 h-4 text-electric-600" />
                {inspectProfile.student.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-brandpurple-600" />
                {inspectProfile.student.experience_level}
              </span>
              <span>Availability: {inspectProfile.student.availability}</span>
            </div>

            {inspectProfile.student.bio && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Bio
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {inspectProfile.student.bio}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(inspectProfile.student.skills || []).map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-electric-500/10 text-electric-600"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {(inspectProfile.student.project_links || []).length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Project Links
                </h4>
                <div className="space-y-1">
                  {inspectProfile.student.project_links
                    .map((link) => ({ raw: link, href: normalizeExternalUrl(link) }))
                    .filter((item) => item.href)
                    .map((item) => (
                      <a
                        key={item.raw}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-xs font-semibold text-electric-600 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {item.raw}
                      </a>
                    ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <FolderGit2 className="w-4 h-4 text-brandpurple-600" />
                Portfolio Projects ({inspectProfile.portfolio?.length || 0})
              </h4>
              {!inspectProfile.portfolio?.length ? (
                <p className="text-xs text-slate-500">No portfolio entries added yet.</p>
              ) : (
                <div className="space-y-3">
                  {inspectProfile.portfolio.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-navy-900">{p.title}</p>
                        <span className="text-[11px] text-slate-500">{p.completion_date}</span>
                      </div>
                      <p className="text-xs text-slate-600">{p.description}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {normalizeExternalUrl(p.github_link) && (
                          <a
                            href={normalizeExternalUrl(p.github_link)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline"
                          >
                            <Github className="w-3.5 h-3.5" /> GitHub
                          </a>
                        )}
                        {normalizeExternalUrl(p.live_link) && (
                          <a
                            href={normalizeExternalUrl(p.live_link)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
