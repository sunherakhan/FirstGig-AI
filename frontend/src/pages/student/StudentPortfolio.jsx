import React, { useEffect, useState } from 'react';
import {
  Award,
  Calendar,
  ExternalLink,
  FolderGit2,
  Github,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import TagInput from '../../components/TagInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { api, normalizeExternalUrl } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const EMPTY_FORM = {
  title: '',
  description: '',
  technologies: [],
  github_link: '',
  live_link: '',
  completion_date: '',
  certificate_or_sample: '',
};

export default function StudentPortfolio() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { toast } = useToast();

  const loadPortfolio = async () => {
    setLoading(true);
    try {
      const data = await api.listPortfolio();
      setItems(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description,
      technologies: item.technologies || [],
      github_link: item.github_link || '',
      live_link: item.live_link || '',
      completion_date: item.completion_date || '',
      certificate_or_sample: item.certificate_or_sample || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingItem) {
        await api.updatePortfolioItem(editingItem.id, form);
        toast.success('Portfolio project updated!');
      } else {
        await api.createPortfolioItem(form);
        toast.success('Project added to your portfolio!');
      }
      setModalOpen(false);
      await loadPortfolio();
    } catch (err) {
      toast.error(err.message || 'Could not save portfolio entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deletePortfolioItem(deleteTarget.id);
      toast.success('Portfolio item removed.');
      setDeleteTarget(null);
      await loadPortfolio();
    } catch (err) {
      toast.error(err.message || 'Could not delete item');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Portfolio"
      subtitle="Showcase academic projects, mini-gigs, GitHub repos, live demos, and certificates"
      actions={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs sm:text-sm font-bold shadow-glow hover:opacity-95"
        >
          <Plus className="w-4 h-4" />
          Add Project / Work Sample
        </button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your portfolio..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="Your portfolio is ready for your first project"
          description="Add a college assignment, hackathon project, GitHub link, or certificate so employers can evaluate your practical skills."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Add First Project
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm card-hover flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-navy-900 leading-snug">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-electric-600 hover:bg-slate-100"
                      aria-label="Edit project"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

                {item.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {item.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-electric-500/10 text-electric-600"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {item.certificate_or_sample && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-brandpurple-700 bg-brandpurple-500/10 px-3 py-1.5 rounded-xl">
                    <Award className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.certificate_or_sample}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  {item.completion_date}
                </span>

                <div className="flex items-center gap-2">
                  {normalizeExternalUrl(item.github_link) && (
                    <a
                      href={normalizeExternalUrl(item.github_link)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-navy-900 font-semibold hover:bg-slate-200"
                    >
                      <Github className="w-3.5 h-3.5" />
                      Code
                    </a>
                  )}
                  {normalizeExternalUrl(item.live_link) && (
                    <a
                      href={normalizeExternalUrl(item.live_link)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-electric-500/10 text-electric-600 font-semibold hover:bg-electric-500/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
        subtitle="Visible to employers reviewing your applications"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Campus Event Discovery Web App"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Project Description *
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what you built, your role, and the outcome..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>

          <TagInput
            label="Technologies Used"
            values={form.technologies}
            onChange={(technologies) => setForm({ ...form, technologies })}
            placeholder="e.g., React, Python, SQLite"
            suggestions={['Python', 'React', 'Tailwind CSS', 'FastAPI', 'SQLite', 'Figma', 'Git']}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                GitHub Link
              </label>
              <input
                type="url"
                value={form.github_link}
                onChange={(e) => setForm({ ...form, github_link: e.target.value })}
                placeholder="https://github.com/username/repo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Live Project Link
              </label>
              <input
                type="url"
                value={form.live_link}
                onChange={(e) => setForm({ ...form, live_link: e.target.value })}
                placeholder="https://my-demo.vercel.app"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Completion Date *
              </label>
              <input
                type="date"
                required
                value={form.completion_date}
                onChange={(e) => setForm({ ...form, completion_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Certificates or Work Samples
              </label>
              <input
                type="text"
                value={form.certificate_or_sample}
                onChange={(e) =>
                  setForm({ ...form, certificate_or_sample: e.target.value })
                }
                placeholder="e.g., Google Data Analytics Certificate"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>
          </div>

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
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add to Portfolio'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Portfolio Entry"
        message={`Remove "${deleteTarget?.title}" from your portfolio? This action cannot be undone.`}
        confirmText="Delete"
      />
    </DashboardLayout>
  );
}
