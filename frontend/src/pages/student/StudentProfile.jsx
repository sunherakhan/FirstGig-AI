import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import TagInput from '../../components/TagInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const SKILL_SUGGESTIONS = [
  'Python',
  'SQL',
  'FastAPI',
  'Machine Learning',
  'Pandas',
  'Scikit-learn',
  'React',
  'JavaScript',
  'Tailwind CSS',
  'HTML',
  'CSS',
  'Figma',
  'Canva',
  'Java',
  'Git',
  'QA',
];

const INTEREST_SUGGESTIONS = [
  'Artificial Intelligence',
  'Data Science',
  'Backend Development',
  'Frontend Engineering',
  'UI/UX Design',
  'Content & Marketing',
  'QA & Testing',
];

const AVAILABILITY_OPTIONS = [
  'Part-time (10-15 hrs/wk)',
  'Flexible (5-10 hrs/wk)',
  'Flexible (15 hrs/wk)',
  'Weekends Only',
  'Full-time (Summer / Break)',
];

const EXPERIENCE_OPTIONS = [
  'No Experience Required',
  'Beginner',
  'Fresher',
  'Intermediate',
];

export default function StudentProfile() {
  const { updateUserLocal } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    college: '',
    education: '',
    skills: [],
    interests: [],
    availability: 'Part-time (10-15 hrs/wk)',
    experience_level: 'Beginner',
    bio: '',
    project_links: [],
  });

  useEffect(() => {
    api
      .getStudentProfile()
      .then((data) => {
        setForm({
          full_name: data.full_name || '',
          college: data.college || '',
          education: data.education || '',
          skills: data.skills || [],
          interests: data.interests || [],
          availability: data.availability || 'Part-time (10-15 hrs/wk)',
          experience_level: data.experience_level || 'Beginner',
          bio: data.bio || '',
          project_links: data.project_links || [],
        });
      })
      .catch((err) => toast.error(err.message || 'Could not load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateStudentProfile(form);
      updateUserLocal(updated);
      toast.success('Profile saved! Your AI recommendations will reflect these updates.');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Keep your skills, education, availability, and project links up to date for sharper AI matches"
    >
      {loading ? (
        <LoadingSpinner label="Loading profile..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6 max-w-4xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                College / University
              </label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Education Details
              </label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                placeholder="e.g., B.Tech Computer Science"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Availability
              </label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              >
                {form.availability && !AVAILABILITY_OPTIONS.includes(form.availability) && (
                  <option value={form.availability}>{form.availability}</option>
                )}
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/30"
              >
                {form.experience_level && !EXPERIENCE_OPTIONS.includes(form.experience_level) && (
                  <option value={form.experience_level}>{form.experience_level}</option>
                )}
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <TagInput
            label="Skills (used directly by the AI Recommendation Engine)"
            values={form.skills}
            onChange={(skills) => setForm({ ...form, skills })}
            placeholder="Add a skill (e.g., Python, SQL, React)"
            suggestions={SKILL_SUGGESTIONS}
          />

          <TagInput
            label="Interests"
            values={form.interests}
            onChange={(interests) => setForm({ ...form, interests })}
            placeholder="Add an area of interest"
            suggestions={INTEREST_SUGGESTIONS}
          />

          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Short Professional Bio
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Write 2–3 sentences about what you're studying, projects you enjoy, and the type of beginner gig you're looking for..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>

          <TagInput
            label="Project / Profile Links (GitHub, Portfolio, LinkedIn)"
            values={form.project_links}
            onChange={(project_links) => setForm({ ...form, project_links })}
            placeholder="Paste URL (e.g., https://github.com/username/project) and press Enter"
          />

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow hover:opacity-95 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Profile...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
