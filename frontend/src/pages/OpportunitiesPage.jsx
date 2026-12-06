import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, RotateCcw, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import OpportunityCard from '../components/OpportunityCard';
import OpportunityModal from '../components/OpportunityModal';
import ApplyModal from '../components/ApplyModal';
import ReportModal from '../components/ReportModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const CATEGORIES = [
  'All',
  'Software Development',
  'Web & Frontend',
  'Data & AI/ML',
  'Design & Creative',
  'Content & Marketing',
  'QA & Testing',
];

const EXPERIENCE_LEVELS = [
  'All',
  'No Experience Required',
  'Beginner',
  'Intermediate',
];

const WORK_MODES = ['All', 'Remote', 'Onsite', 'Hybrid'];
const PAID_OPTIONS = [
  { label: 'All Compensation', value: 'all' },
  { label: 'Paid Only', value: 'paid' },
  { label: 'Unpaid / Mentorship', value: 'unpaid' },
];

export default function OpportunitiesPage() {
  const { isAuthenticated, role } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [opportunities, setOpportunities] = useState([]);
  const [matchScores, setMatchScores] = useState({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [skill, setSkill] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [paid, setPaid] = useState('all');

  const [selectedOpp, setSelectedOpp] = useState(null);
  const [applyOpp, setApplyOpp] = useState(null);
  const [reportOpp, setReportOpp] = useState(null);

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listOpportunities({
        search,
        category,
        skill,
        experience_level: experienceLevel,
        work_mode: workMode,
        paid,
      });
      setOpportunities(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  }, [search, category, skill, experienceLevel, workMode, paid, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOpportunities();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchOpportunities]);

  useEffect(() => {
    if (isAuthenticated && role === 'student') {
      api
        .getRecommendations()
        .then((recs) => {
          const map = {};
          recs.forEach((r) => {
            map[r.opportunity.id] = r.match_score;
          });
          setMatchScores(map);
        })
        .catch(() => {});
    } else {
      setMatchScores({});
    }
  }, [isAuthenticated, role]);

  const handleApplyClick = (opp) => {
    if (!isAuthenticated) {
      toast.info('Please sign in or register as a Student to apply.');
      navigate('/login');
      return;
    }
    if (role !== 'student') {
      toast.error('Only student accounts can apply to opportunities.');
      return;
    }
    setApplyOpp(opp);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setSkill('');
    setExperienceLevel('All');
    setWorkMode('All');
    setPaid('all');
  };

  const content = (
    <div className="space-y-6">
      {/* Header Banner for Public View */}
      {!isAuthenticated && (
        <div className="bg-hero-gradient text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-electric-400 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Beginner-Friendly Marketplace
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Explore Small Work Opportunities
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Sample opportunities are clearly labeled as Demo Listings alongside live community posts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white text-sm font-bold shadow-glow"
          >
            Sign Up for AI Match Scores
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, companies, skills, or keywords..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>
          <div className="md:col-span-4 relative">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="Filter by skill (e.g., Python, React, Figma)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={resetFilters}
              className="w-full h-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            aria-label="Filter by experience level"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          >
            {EXPERIENCE_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                Level: {lvl}
              </option>
            ))}
          </select>

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            aria-label="Filter by work mode"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          >
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                Mode: {m}
              </option>
            ))}
          </select>

          <select
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            aria-label="Filter by payment status"
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          >
            {PAID_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>
          Showing {opportunities.length} open opportunit{opportunities.length === 1 ? 'y' : 'ies'}
        </span>
        {role === 'student' && (
          <span className="text-electric-600">
            Showing personalized AI Match % on each card
          </span>
        )}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <LoadingSpinner label="Searching opportunities..." />
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching opportunities found"
          description="Try clearing some filters or searching with broader skill keywords."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {opportunities.map((opp) => (
            <OpportunityCard
              key={opp.id}
              opportunity={opp}
              matchScore={matchScores[opp.id] ?? null}
              role={role}
              onApply={handleApplyClick}
              onViewDetails={setSelectedOpp}
              onReport={setReportOpp}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <OpportunityModal
        opportunity={selectedOpp}
        isOpen={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        onApply={handleApplyClick}
        onReport={setReportOpp}
        role={role}
      />

      <ApplyModal
        opportunity={applyOpp}
        isOpen={Boolean(applyOpp)}
        onClose={() => setApplyOpp(null)}
        onSuccess={() => fetchOpportunities()}
      />

      <ReportModal
        opportunity={reportOpp}
        isOpen={Boolean(reportOpp)}
        onClose={() => setReportOpp(null)}
        onReported={() => fetchOpportunities()}
      />
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout
        title="Explore Opportunities"
        subtitle="Filter beginner-friendly tasks, internships, and mini-projects"
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {content}
      </div>
    </PublicLayout>
  );
}
