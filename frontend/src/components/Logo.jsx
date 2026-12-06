import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ dark = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric-600 to-brandpurple-600 flex items-center justify-center shadow-glow transition-transform group-hover:scale-105">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 17L9.5 6.5L14 14L20 6.5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="6.5" r="2" fill="#93C5FD" />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-navy-900'
          }`}
        >
          FirstGig{' '}
          <span className="bg-gradient-to-r from-electric-500 to-brandpurple-500 bg-clip-text text-transparent">
            AI
          </span>
        </span>
      </div>
    </Link>
  );
}
