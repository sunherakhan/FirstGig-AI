import React, { useEffect, useState } from 'react';
import { BadgeCheck, Save, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

export default function EmployerProfile() {
  const { updateUserLocal } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDemoVerified, setIsDemoVerified] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    company_name: '',
    company_description: '',
    industry: '',
    location: '',
    website: '',
  });

  useEffect(() => {
    api
      .getEmployerProfile()
      .then((data) => {
        setIsDemoVerified(Boolean(data.is_demo_verified));
        setForm({
          full_name: data.full_name || '',
          company_name: data.company_name || '',
          company_description: data.company_description || '',
          industry: data.industry || '',
          location: data.location || '',
          website: data.website || '',
        });
      })
      .catch((err) => toast.error(err.message || 'Could not load company profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateEmployerProfile(form);
      updateUserLocal(updated);
      toast.success('Company profile updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update company profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Company & Provider Profile"
      subtitle="Information shown to students alongside your opportunities"
    >
      {loading ? (
        <LoadingSpinner label="Loading company profile..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5 max-w-3xl"
        >
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Provider Badge Status</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {isDemoVerified
                  ? 'Seeded prototype provider account labeled as Demo Verified.'
                  : 'Standard community account. Real-world identity verification is not active in this prototype.'}
              </p>
            </div>
            {isDemoVerified ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 shrink-0">
                <BadgeCheck className="w-4 h-4" />
                Demo Verified Provider
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-200/70 text-slate-700 shrink-0">
                <ShieldCheck className="w-4 h-4" />
                Community Provider
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Contact Name *
              </label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Company / Provider Name *
              </label>
              <input
                type="text"
                required
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Industry
              </label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-navy-900 mb-1.5">
                Website
              </label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy-900 mb-1.5">
              Company Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.company_description}
              onChange={(e) => setForm({ ...form, company_description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
