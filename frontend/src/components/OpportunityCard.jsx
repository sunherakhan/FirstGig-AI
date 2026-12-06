import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Flag,
  MapPin,
  Sparkles,
} from 'lucide-react';

export default function OpportunityCard({
  opportunity,
  matchScore = null,
  onApply,
  onViewDetails,
  onReport,
  role,
}) {
  const isFlagged = opportunity.safety?.is_flagged;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm card-hover flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        {/* Top badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-electric-500/10 text-electric-600 border border-electric-500/20">
              {opportunity.category}
            </span>
            {opportunity.is_demo && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-brandpurple-500/10 text-brandpurple-700 border border-brandpurple-500/20">
                Demo Listing
              </span>
            )}
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                opportunity.is_paid
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {opportunity.is_paid ? 'Paid' : 'Unpaid'}
            </span>
          </div>

          {matchScore !== null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              {Math.round(matchScore)}% Match
            </span>
          )}
        </div>

        {/* Title & Provider */}
        <div>
          <h3 className="text-lg font-bold text-navy-900 leading-snug">
            {opportunity.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              {opportunity.employer?.company_name}
            </span>
            {opportunity.employer?.is_demo_verified ? (
              <span
                title="Sample demo provider for prototype demonstration"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200"
              >
                <BadgeCheck className="w-3 h-3 text-sky-600" />
                Demo Verified Provider
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500">
                Community Provider
              </span>
            )}
          </div>
        </div>

        {/* Safety Warning */}
        {isFlagged && (
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Safety Notice</p>
              <p className="text-amber-800 mt-0.5">{opportunity.safety.warnings[0]}</p>
            </div>
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
          {opportunity.description}
        </p>

        {/* Required Skills */}
        <div className="flex flex-wrap gap-1.5">
          {(opportunity.required_skills || []).map((skill) => (
            <span
              key={skill}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-electric-500 shrink-0" />
            <span>{opportunity.work_mode} • {opportunity.experience_level}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brandpurple-500 shrink-0" />
            <span className="truncate">{opportunity.duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Deadline: {opportunity.deadline}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate font-medium text-slate-800">
              {opportunity.payment_details}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(opportunity)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50 transition-colors"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => onReport(opportunity)}
            title="Report suspicious listing"
            className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
            aria-label={`Report ${opportunity.title}`}
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        </div>

        {role !== 'employer' && (
          opportunity.has_applied ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              {opportunity.application_status || 'Applied'}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onApply(opportunity)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs font-bold shadow-sm hover:opacity-95 transition-opacity"
            >
              Apply Now
            </button>
          )
        )}
      </div>
    </div>
  );
}
