import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  Lightbulb,
  Sparkles,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MatchGauge } from '../../components/Charts';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ApplyModal from '../../components/ApplyModal';
import OpportunityModal from '../../components/OpportunityModal';
import ReportModal from '../../components/ReportModal';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

export default function StudentRecommendations() {
  const { user, role } = useAuth();
  const { toast } = useToast();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyOpp, setApplyOpp] = useState(null);
  const [detailsOpp, setDetailsOpp] = useState(null);
  const [reportOpp, setReportOpp] = useState(null);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const data = await api.getRecommendations();
      setRecommendations(data);
    } catch (err) {
      toast.error(err.message || 'Failed to compute AI recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  return (
    <DashboardLayout
      title="AI Recommendation Engine"
      subtitle="Opportunities ranked from highest to lowest using TF-IDF Vectorization & Cosine Similarity"
      actions={
        <Link
          to="/student/profile"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-navy-900 hover:bg-slate-50"
        >
          <UserCircle2 className="w-4 h-4 text-electric-600" />
          Refine My Skills
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Engine Explanation Banner */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-electric-600 to-brandpurple-600 text-white flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-navy-900">
                Active Profile Signals for {user?.full_name}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Skills ({user?.skills?.length || 0}):{' '}
                <span className="font-semibold text-navy-900">
                  {user?.skills?.join(', ') || 'None added yet'}
                </span>{' '}
                • Experience: <span className="font-semibold">{user?.experience_level}</span> •
                Availability: <span className="font-semibold">{user?.availability}</span>
              </p>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brandpurple-500/10 text-brandpurple-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            Scikit-learn Content Filtering
          </span>
        </div>

        {loading ? (
          <LoadingSpinner label="Running TF-IDF vectorizer and cosine similarity..." />
        ) : recommendations.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No open opportunities to rank"
            description="Check back soon or ask employers to publish new beginner-friendly tasks."
          />
        ) : (
          <div className="space-y-5">
            {recommendations.map((rec, index) => {
              const opp = rec.opportunity;
              const b = rec.score_breakdown;

              return (
                <div
                  key={opp.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-5 card-hover"
                >
                  {/* Top Row */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-4">
                      <MatchGauge score={rec.match_score} size={80} />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-navy-900 text-white">
                            Rank #{index + 1}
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
                        <h3 className="text-xl font-extrabold text-navy-900 mt-1.5">
                          {opp.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {opp.employer?.company_name} • {opp.work_mode} • {opp.duration} •{' '}
                          <span className="font-semibold text-emerald-700">
                            {opp.payment_details}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDetailsOpp(opp)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-navy-900 hover:bg-slate-50"
                      >
                        Full Details
                      </button>
                      {opp.has_applied ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          {opp.application_status || 'Applied'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setApplyOpp(opp)}
                          className="px-5 py-2 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-xs font-bold shadow-glow hover:opacity-95"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Score Breakdown Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                    {[
                      { label: 'Skill Match (40%)', value: b.skill_match },
                      { label: 'TF-IDF Cosine (30%)', value: b.tfidf_similarity },
                      { label: 'Interest Fit (15%)', value: b.interest_match },
                      { label: 'Experience Fit (10%)', value: b.experience_match },
                      { label: 'Availability (5%)', value: b.availability_match },
                    ].map((metric) => (
                      <div key={metric.label} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-slate-500">{metric.label}</span>
                          <span className="text-navy-900">{Math.round(metric.value)}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-electric-600 to-brandpurple-600"
                            style={{ width: `${Math.min(100, metric.value)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Skills & Explanations */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Matching & Missing Skills */}
                    <div className="p-4 rounded-xl border border-slate-200/80 space-y-3">
                      <div>
                        <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5 mb-2">
                          <CheckCircle2 className="w-4 h-4" />
                          Matching Skills ({rec.matching_skills.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.matching_skills.length > 0 ? (
                            rec.matching_skills.map((sk) => (
                              <span
                                key={sk}
                                className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                              >
                                {sk}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No direct overlap yet</span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-xs font-bold text-amber-700 flex items-center gap-1.5 mb-2">
                          <XCircle className="w-4 h-4" />
                          Missing Skills ({rec.missing_skills.length})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {rec.missing_skills.length > 0 ? (
                            rec.missing_skills.map((sk) => (
                              <span
                                key={sk}
                                className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"
                              >
                                {sk}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-emerald-600 font-semibold">
                              All required skills covered!
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Why Recommended */}
                    <div className="p-4 rounded-xl border border-slate-200/80 space-y-2">
                      <p className="text-xs font-bold text-navy-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-electric-600" />
                        Why This Opportunity Is Recommended
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                        {rec.recommendation_reasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Skill Improvement Suggestions */}
                    <div className="p-4 rounded-xl border border-brandpurple-500/20 bg-brandpurple-500/5 space-y-2">
                      <p className="text-xs font-bold text-brandpurple-700 flex items-center gap-1.5">
                        <Lightbulb className="w-4 h-4" />
                        Skill Improvement Suggestions
                      </p>
                      <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                        {rec.skill_suggestions.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ApplyModal
        opportunity={applyOpp}
        isOpen={Boolean(applyOpp)}
        onClose={() => setApplyOpp(null)}
        onSuccess={() => loadRecommendations()}
      />

      <OpportunityModal
        opportunity={detailsOpp}
        isOpen={Boolean(detailsOpp)}
        onClose={() => setDetailsOpp(null)}
        onApply={setApplyOpp}
        onReport={setReportOpp}
        role={role}
      />

      <ReportModal
        opportunity={reportOpp}
        isOpen={Boolean(reportOpp)}
        onClose={() => setReportOpp(null)}
        onReported={() => loadRecommendations()}
      />
    </DashboardLayout>
  );
}
