import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import Modal from './Modal';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';

const REPORT_REASONS = [
  'Suspicious payment terms or asks for fees',
  'Misleading or inaccurate description',
  'Spam / Scam listing',
  'Unrealistic deadlines or unpaid exploitation',
  'Other safety concern',
];

export default function ReportModal({ opportunity, isOpen, onClose, onReported }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  if (!opportunity) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.submitReport({
        opportunity_id: opportunity.id,
        reason,
        details,
      });
      toast.success('Report submitted. A safety notice is now shown on this listing.');
      setDetails('');
      onReported?.(opportunity.id);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Could not submit report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Suspicious Opportunity"
      subtitle={opportunity.title}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-navy-900 mb-1.5">
            Reason for Report
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900 mb-1.5">
            Additional Details
          </label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe what seemed suspicious or misleading..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 disabled:opacity-60"
          >
            <Flag className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
