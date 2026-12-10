import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  Flag,
  Globe,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import Modal from './Modal';
import { normalizeExternalUrl } from '../services/api';

export default function OpportunityModal({
  opportunity,
  isOpen,
  onClose,
  onApply,
  onReport,
  role,
}) {
  if (!opportunity) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={opportunity.title}
      subtitle={`${opportunity.employer?.company_name} • ${opportunity.category}`}
    >
      <div className="space-y-5">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {opportunity.is_demo && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brandpurple-500/10 text-brandpurple-700 border border-brandpurple-500/20">
              Demo Listing
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-electric-500/10 text-electric-600">
            {opportunity.experience_level}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {opportunity.work_mode}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              opportunity.is_paid
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {opportunity.is_paid ? 'Paid Opportunity' : 'Unpaid / Learning'}
          </span>
        </div>

        {/* Safety Warnings */}
        {opportunity.safety?.is_flagged && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Trust &amp; Safety Warning
            </div>
            <ul className="list-disc pl-5 text-xs text-amber-800 space-y-1">
              {opportunity.safety.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Key Terms */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-sm">
          <div className="flex items-start gap-2.5">
            <DollarSign className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Payment Terms</p>
              <p className="font-semibold text-navy-900">{opportunity.payment_details}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-electric-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Application Deadline</p>
              <p className="font-semibold text-navy-900">{opportunity.deadline}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-brandpurple-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Estimated Duration</p>
              <p className="font-semibold text-navy-900">{opportunity.duration}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Work Mode</p>
              <p className="font-semibold text-navy-900">{opportunity.work_mode}</p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-sm font-bold text-navy-900 mb-1.5">Opportunity Overview</h4>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {opportunity.description}
          </p>
        </div>

        {/* Required Skills */}
        <div>
          <h4 className="text-sm font-bold text-navy-900 mb-2">Required Skills</h4>
          <div className="flex flex-wrap gap-2">
            {(opportunity.required_skills || []).map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-electric-500/10 text-electric-600 border border-electric-500/20"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Provider Information */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-navy-800" />
              <h4 className="text-sm font-bold text-navy-900">
                {opportunity.employer?.company_name}
              </h4>
            </div>
            {opportunity.employer?.is_demo_verified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                <BadgeCheck className="w-3.5 h-3.5" />
                Demo Verified Provider
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5" />
                Unverified Community Account
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {opportunity.employer?.company_description}
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
            <span>Contact: {opportunity.employer?.full_name}</span>
            <span>Location: {opportunity.employer?.location}</span>
            {normalizeExternalUrl(opportunity.employer?.website) && (
              <a
                href={normalizeExternalUrl(opportunity.employer.website)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-electric-600 hover:underline"
              >
                <Globe className="w-3.5 h-3.5" />
                Website
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReport(opportunity);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            Report Listing
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            {role !== 'employer' && !opportunity.has_applied && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onApply(opportunity);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow hover:opacity-95"
              >
                Apply Now
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
