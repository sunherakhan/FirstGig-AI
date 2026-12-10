import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  DollarSign,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import TagInput from '../../components/TagInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { api } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const CATEGORIES = [
  'Software Development',
  'Web & Frontend',
  'Data & AI/ML',
  'Design & Creative',
  'Content & Marketing',
  'QA & Testing',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  required_skills: [],
  category: 'Software Development',
  experience_level: 'Beginner',
  duration: '4 weeks (10 hrs/week)',
  deadline: '2027-03-15',
  is_paid: true,
  payment_details: '$200 stipend',
  work_mode: 'Remote',
  status: 'Open',
};

export default function EmployerOpportunities() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { toast } = useToast();

  const loadMine = async () => {
    setLoading(true);
    try {
      const data = await api.listMyOpportunities();
      setOpportunities(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load your opportunities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate();
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditingOpp(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (opp) => {
    setEditingOpp(opp);
    setForm({
      title: opp.title,
      description: opp.description,
      required_skills: opp.required_skills || [],
      category: opp.category,
      experience_level: opp.experience_level,
      duration: opp.duration,
      deadline: opp.deadline,
      is_paid: opp.is_paid,
      payment_details: opp.payment_details,
      work_mode: opp.work_mode,
      status: opp.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.required_skills.length) {
      toast.error('Please add at least one required skill.');
      return;
    }
    setSaving(true);
    try {
      if (editingOpp) {
        await api.updateOpportunity(editingOpp.id, form);
        toast.success('Opportunity updated successfully!');
      } else {
        await api.createOpportunity(form);
        toast.success('New opportunity published!');
      }
      setModalOpen(false);
      await loadMine();
    } catch (err) {
      toast.error(err.message || 'Could not save opportunity');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteOpportunity(deleteTarget.id);
      toast.success('Opportunity deleted.');
      setDeleteTarget(null);
      await loadMine();
    } catch (err) {
      toast.error(err.message || 'Could not delete opportunity');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Post & Manage Opportunities"
      subtitle="Publish beginner-friendly tasks, internships, or mini-projects and manage active listings"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs sm:text-sm font-bold shadow-glow hover:opacity-95"
        >
          <Plus className="w-4 h-4" />
          Post New Opportunity
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your listings..." />
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No opportunities posted yet"
          description="Create your first beginner-friendly gig so our AI recommendation engine can match interested students."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Post Your First Gig
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      opp.status === 'Open'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {opp.status}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-electric-500/10 text-electric-600">
                    {opp.category}
                  </span>
                  {opp.is_demo && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brandpurple-500/10 text-brandpurple-700">
                      Demo Listing
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-extrabold text-navy-900">{opp.title}</h3>
                <p className="text-sm text-slate-600 line-clamp-2">{opp.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {(opp.required_skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span>{opp.work_mode} • {opp.experience_level}</span>
                  <span>{opp.duration}</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Deadline: {opp.deadline}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <DollarSign className="w-3.5 h-3.5" />
                    {opp.payment_details}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0">
                <Link
                  to={`/employer/applications?opp=${opp.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-electric-500/10 text-electric-600 text-xs font-bold hover:bg-electric-500/20"
                >
                  <Users className="w-4 h-4" />
                  {opp.applicants_count} Applicant{opp.applicants_count === 1 ? '' : 's'}
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(opp)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-navy-900 hover:bg-slate-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(opp)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOpp ? 'Edit Opportunity' : 'Post a New Opportunity'}
        subtitle="Provide clear scope, payment terms, and beginner-friendly requirements"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Opportunity Title *
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Beginner Python Automation Helper"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Description *
            </label>
            <textarea
              rows={4}
              required
              minLength={15}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the deliverables, learning support, and expected outcome..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>

          <TagInput
            label="Required Skills *"
            values={form.required_skills}
            onChange={(required_skills) => setForm({ ...form, required_skills })}
            placeholder="Type a skill and press Enter"
            suggestions={['Python', 'SQL', 'React', 'JavaScript', 'Figma', 'Git', 'QA', 'Pandas']}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Experience Level
              </label>
              <select
                value={form.experience_level}
                onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option>No Experience Required</option>
                <option>Beginner</option>
                <option>Intermediate</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Work Mode
              </label>
              <select
                value={form.work_mode}
                onChange={(e) => setForm({ ...form, work_mode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Remote">Remote</option>
                <option value="Onsite">Onsite</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Duration *
              </label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g., 4 weeks (10 hrs/week)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Application Deadline *
              </label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Compensation Type
              </label>
              <select
                value={form.is_paid ? 'paid' : 'unpaid'}
                onChange={(e) => {
                  const paidBool = e.target.value === 'paid';
                  const currentDetails = (form.payment_details || '').trim();
                  setForm({
                    ...form,
                    is_paid: paidBool,
                    payment_details: paidBool
                      ? !currentDetails || currentDetails.toLowerCase().startsWith('unpaid')
                        ? '$200 stipend'
                        : currentDetails
                      : 'Unpaid (Mentorship & Certificate)',
                  });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid / Mentorship</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Payment Details *
              </label>
              <input
                type="text"
                required
                value={form.payment_details}
                onChange={(e) => setForm({ ...form, payment_details: e.target.value })}
                placeholder="e.g., $250 fixed stipend or Unpaid (Certificate + Mentorship)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          {editingOpp && (
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Listing Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Open">Open (Accepting Applications)</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingOpp ? 'Save Changes' : 'Publish Opportunity'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Opportunity"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? All associated applications will also be removed.`}
        confirmText="Delete Listing"
      />
    </DashboardLayout>
  );
}
