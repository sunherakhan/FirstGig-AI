import React, { useState } from 'react';
import { Send } from 'lucide-react';
import Modal from './Modal';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function ApplyModal({ opportunity, isOpen, onClose, onSuccess }) {
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  if (!opportunity) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.applyToOpportunity({
        opportunity_id: opportunity.id,
        cover_note: coverNote,
      });
      toast.success(`Application submitted to ${opportunity.title}!`);
      setCoverNote('');
      onSuccess?.(opportunity.id);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Could not submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Apply: ${opportunity.title}`}
      subtitle={`${opportunity.employer?.company_name} • ${opportunity.payment_details}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          Your saved profile, skills, availability, and portfolio links will automatically be
          shared with the provider.
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy-900 mb-1.5">
            Short Note to Provider (Optional)
          </label>
          <textarea
            rows={4}
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            placeholder="Share why this opportunity excites you or mention a relevant coursework/mini-project..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30 focus:border-electric-500"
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
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow hover:opacity-95 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
