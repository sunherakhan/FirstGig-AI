import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  FolderGit2,
  GraduationCap,
  Layers,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { api } from '../services/api';

const PRESET_PROFILES = [
  {
    label: 'Python + ML + SQL',
    skills: ['Python', 'Machine Learning', 'SQL'],
    interests: ['Data Science', 'Backend Development'],
  },
  {
    label: 'React + Tailwind + Figma',
    skills: ['React', 'Tailwind CSS', 'Figma', 'JavaScript'],
    interests: ['Frontend Engineering', 'UI/UX Design'],
  },
  {
    label: 'Content + Canva + QA',
    skills: ['Copywriting', 'Canva', 'QA', 'Testing'],
    interests: ['Content & Marketing', 'Product Quality'],
  },
];

const DEMO_STATS = [
  { label: 'Demo Beginner Gigs Seeded', value: '10+', note: 'Demo dataset' },
  { label: 'AI Matching Signals', value: '5', note: 'TF-IDF + Skills + Fit' },
  { label: 'Prior Experience Required', value: '0 Yrs', note: 'Beginner-first focus' },
  { label: 'Application Status Stages', value: '5', note: 'End-to-end tracking' },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Aarav S. (Demo Student Story)',
    role: '3rd Year B.Tech CS • Sample Persona',
    quote:
      'Seeing exact matching and missing skills alongside a 0–100 TF-IDF match score helped me focus on my first Python + SQL mini-project instead of applying blindly.',
  },
  {
    name: 'Maya L. (Demo Student Story)',
    role: '2nd Year Design & Tech • Sample Persona',
    quote:
      'Adding my campus club portal to the FirstGig portfolio gave startups real proof of my React and Figma work even without prior job history.',
  },
  {
    name: 'Elena V. (Demo Startup Story)',
    role: 'NovaTech Labs (Demo) • Sample Provider',
    quote:
      'Posting scoped 4-week beginner tasks lets us mentor motivated college talent and evaluate real deliverables effortlessly.',
  },
];

export default function LandingPage() {
  const { hash } = useLocation();
  const [activePreset, setActivePreset] = useState(0);
  const [previewMatches, setPreviewMatches] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(true);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [hash]);

  useEffect(() => {
    let active = true;
    setPreviewLoading(true);
    const preset = PRESET_PROFILES[activePreset];
    api
      .previewRecommendations({
        skills: preset.skills,
        interests: preset.interests,
        availability: 'Part-time (10-15 hrs/wk)',
        experience_level: 'Beginner',
      })
      .then((data) => {
        if (active) setPreviewMatches(data.slice(0, 3));
      })
      .catch(() => {
        if (active) setPreviewMatches([]);
      })
      .finally(() => {
        if (active) setPreviewLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activePreset]);

  return (
    <PublicLayout transparentNav>
      {/* HERO SECTION */}
      <section className="bg-hero-gradient text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-electric-400">
              <Sparkles className="w-3.5 h-3.5 text-brandpurple-500" />
              FirstGig AI • Your First Step Towards Your Career
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Your Skills.{' '}
              <span className="bg-gradient-to-r from-electric-400 via-sky-300 to-brandpurple-500 bg-clip-text text-transparent">
                Your First Opportunity.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              FirstGig AI connects college students, fresh graduates, and beginners with
              beginner-friendly tasks, freelance gigs, internships, and mini-projects —
              using real TF-IDF &amp; Cosine Similarity AI matching without requiring prior
              professional experience.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-electric-600 to-brandpurple-600 text-white font-bold text-sm shadow-glow hover:opacity-95 transition-all"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm transition-all"
              >
                <Compass className="w-4 h-4 text-electric-400" />
                Explore Opportunities
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                No prior job experience needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Transparent 0–100% AI match breakdown
              </span>
            </div>
          </div>

          {/* Live AI Engine Preview Card */}
          <div className="lg:col-span-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-electric-500 to-brandpurple-600 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Live Scikit-learn AI Match Preview</p>
                    <p className="text-[11px] text-slate-300">Click a skill profile to compute real TF-IDF scores</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Live API
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {PRESET_PROFILES.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setActivePreset(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activePreset === idx
                        ? 'bg-white text-navy-950 shadow-sm'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {previewLoading ? (
                  <div className="py-10 text-center text-xs text-slate-300">
                    Computing TF-IDF vectors &amp; cosine similarity...
                  </div>
                ) : previewMatches.length > 0 ? (
                  previewMatches.map((rec) => (
                    <div
                      key={rec.opportunity.id}
                      className="p-3.5 rounded-2xl bg-navy-950/60 border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-white truncate">
                            {rec.opportunity.title}
                          </p>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-brandpurple-500/30 text-purple-200">
                            Demo
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 truncate mt-0.5">
                          Matches: {rec.matching_skills.join(', ') || 'General profile fit'}
                          {rec.missing_skills.length > 0
                            ? ` • Learn: ${rec.missing_skills.slice(0, 2).join(', ')}`
                            : ''}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-block px-2.5 py-1 rounded-xl bg-gradient-to-r from-electric-500 to-brandpurple-500 text-white text-xs font-extrabold">
                          {Math.round(rec.match_score)}%
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-xs text-slate-300">
                    Start the backend server to preview live TF-IDF matches.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI MATCHING INTRODUCTION */}
      <section id="ai-matching" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-brandpurple-500/10 text-brandpurple-700">
              <Sparkles className="w-3.5 h-3.5" />
              Content-Based AI Recommendation Engine
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900">
              Transparent AI Matching, Not Black-Box Guesswork
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Instead of filtering out beginners for lacking years of experience, FirstGig AI
              evaluates what you actually know and want to learn using Scikit-learn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              {
                icon: Cpu,
                title: 'TF-IDF + Cosine Similarity',
                desc: 'Vectorizes your skills, interests, education, and bio against opportunity requirements.',
              },
              {
                icon: Target,
                title: 'Exact & Missing Skills',
                desc: 'Highlights which required skills you already possess and which 1–2 skills to learn next.',
              },
              {
                icon: TrendingUp,
                title: 'Explainable 0–100 Score',
                desc: 'Every recommendation shows clear reasons and score breakdowns across 5 dimensions.',
              },
              {
                icon: Award,
                title: 'Skill Gap Coaching',
                desc: 'Actionable micro-learning suggestions help students level up for higher-match gigs.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 card-hover"
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-electric-600 to-brandpurple-600 text-white flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-navy-900 text-base">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-navy-900">How FirstGig AI Works</h2>
            <p className="text-slate-600 mt-2">
              Four simple steps from campus skills to your first real-world deliverable.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Build Your Skill Profile',
                desc: 'Add your coursework, programming or creative skills, availability, and project links.',
              },
              {
                step: '02',
                title: 'Get AI-Ranked Matches',
                desc: 'Our TF-IDF engine scores open gigs 0–100% and explains why each role fits you.',
              },
              {
                step: '03',
                title: 'Apply & Track Status',
                desc: 'Submit applications with one click and follow updates from Applied to Accepted.',
              },
              {
                step: '04',
                title: 'Grow Your Portfolio',
                desc: 'Showcase completed mini-projects, GitHub repos, and certificates for future roles.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative card-hover"
              >
                <span className="text-3xl font-extrabold bg-gradient-to-r from-electric-600 to-brandpurple-600 bg-clip-text text-transparent">
                  {s.step}
                </span>
                <h3 className="text-lg font-bold text-navy-900 mt-3">{s.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES + BENEFITS FOR STUDENTS & BUSINESSES */}
      <section id="benefits" className="py-16 sm:py-20 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Features grid */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-3xl font-extrabold text-navy-900">Everything Needed to Start</h2>
                <p className="text-slate-600 mt-1">
                  Built as a complete two-sided workspace for beginners and providers.
                </p>
              </div>
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-electric-600 hover:text-electric-500"
              >
                Browse live listings <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: Layers,
                  title: 'Smart Opportunity Filters',
                  desc: 'Filter by category, skills, experience level, paid/unpaid status, and remote/onsite mode.',
                },
                {
                  icon: FolderGit2,
                  title: 'Verified Student Portfolio Cards',
                  desc: 'Organize GitHub links, live demos, tech stacks, and certificates in one clean showcase.',
                },
                {
                  icon: Briefcase,
                  title: 'Employer Hiring Pipeline',
                  desc: 'Post gigs, inspect applicant portfolios, and update statuses cleanly.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Trust & Safety Guardrails',
                  desc: 'Clear payment terms, deadlines, suspicious-listing alerts, and community reporting.',
                },
                {
                  icon: GraduationCap,
                  title: 'Zero-Experience Friendly',
                  desc: 'Designed specifically for first-time builders, freshers, and college learners.',
                },
                {
                  icon: Rocket,
                  title: 'FastAPI + SQLite Persistence',
                  desc: 'Backed by a database abstraction layer ready for MongoDB or Firebase scaling.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-electric-500/10 text-electric-600 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-navy-900 text-sm">{feat.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Student vs Business Benefits */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-3xl p-8 bg-gradient-to-br from-navy-900 to-navy-800 text-white shadow-xl space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-500/20 text-electric-400 text-xs font-bold">
                <GraduationCap className="w-4 h-4" />
                Benefits for Students &amp; Beginners
              </div>
              <h3 className="text-2xl font-extrabold">Break the "Experience Required" Loop</h3>
              <ul className="space-y-3 text-sm text-slate-200">
                {[
                  'Discover paid and mentorship mini-gigs tailored to your current skill level.',
                  'Understand skill gaps immediately with AI-powered improvement suggestions.',
                  'Build real-world portfolio proof before graduating.',
                  'Track every application status transparently in your dashboard.',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register?role=student"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-navy-900 text-sm font-bold hover:bg-slate-100 transition-colors"
              >
                Join as Student <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-3xl p-8 bg-gradient-to-br from-brandpurple-700 to-electric-600 text-white shadow-xl space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold">
                <Users className="w-4 h-4" />
                Benefits for Startups &amp; Businesses
              </div>
              <h3 className="text-2xl font-extrabold">Get Scoped Tasks Done by Eager Talent</h3>
              <ul className="space-y-3 text-sm text-purple-50">
                {[
                  'Post short-duration projects, QA tasks, content packs, or starter dev gigs in minutes.',
                  'Review structured student skills, availability, and GitHub/live project links.',
                  'Shortlist, accept, or update applicants from one clean dashboard.',
                  'Contribute to early-career mentorship while shipping real team deliverables.',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register?role=employer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-950 text-white text-sm font-bold hover:bg-navy-900 transition-colors"
              >
                Join as Employer <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DEMO STATISTICS */}
      <section className="py-16 bg-navy-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-10">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-brandpurple-500/20 text-purple-300 border border-brandpurple-500/30 mb-2">
                Demo Platform Metrics (Prototype Snapshot)
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Designed for Accessible Early-Career Discovery
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {DEMO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="p-6 rounded-2xl bg-white/5 border border-white/10"
              >
                <p className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-electric-400 to-brandpurple-500 bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-sm font-bold text-white mt-2">{stat.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (DEMO / SAMPLE) */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-electric-500/10 text-electric-600">
              Sample / Demo Stories
            </span>
            <h2 className="text-3xl font-extrabold text-navy-900">
              How Beginners &amp; Teams Use FirstGig AI
            </h2>
            <p className="text-xs text-slate-500">
              Representative sample stories illustrating student and employer workflows in this prototype.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-slate-600 leading-relaxed italic">
                  "{t.quote}"
                </p>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-sm font-bold text-navy-900">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST & SAFETY CALLOUT */}
      <section id="safety" className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
                  Student-First Trust &amp; Safety
                  <BadgeCheck className="w-4 h-4 text-sky-600" />
                </h3>
                <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
                  Every opportunity clearly states payment terms and deadlines. Automated safety
                  checks warn against upfront-fee phrasing, and anyone can report suspicious
                  listings. Demo badges apply strictly to labeled demo accounts.
                </p>
              </div>
            </div>
            <Link
              to="/register"
              className="shrink-0 px-5 py-3 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800 transition-colors"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
