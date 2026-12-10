import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Logo dark />
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              FirstGig AI — Your First Step Towards Your Career. Connecting college students,
              fresh graduates, and beginners with small work opportunities through transparent
              content-based AI matching.
            </p>
            <p className="text-xs text-slate-500">
              Built with React, Tailwind CSS, FastAPI, Scikit-learn TF-IDF &amp; Cosine Similarity.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/opportunities" className="hover:text-white transition-colors">
                  Explore Opportunities
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/register?role=employer" className="hover:text-white transition-colors">
                  Post an Opportunity
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              How It Works
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/#ai-matching" className="hover:text-white transition-colors">
                  AI Recommendation Engine
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition-colors">
                  Student &amp; Business Flow
                </Link>
              </li>
              <li>
                <Link to="/#benefits" className="hover:text-white transition-colors">
                  Benefits
                </Link>
              </li>
              <li>
                <Link to="/#safety" className="hover:text-white transition-colors">
                  Trust &amp; Safety
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FirstGig AI. Prototype platform with clearly labeled demo listings.</p>
          <p>Your Skills. Your First Opportunity.</p>
        </div>
      </div>
    </footer>
  );
}
