import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-screen bg-slate-50' : 'py-16'
      }`}
    >
      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-electric-600/15 to-brandpurple-600/15 flex items-center justify-center border border-electric-500/20">
        <Loader2 className="w-6 h-6 text-electric-600 animate-spin" />
      </div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}
