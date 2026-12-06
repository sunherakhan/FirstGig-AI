import React from 'react';

const PALETTE = ['#2563EB', '#7C3AED', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899'];

export function HorizontalBarChart({ data = [], emptyLabel = 'No chart data yet' }) {
  if (!data.length) {
    return <p className="text-xs text-slate-400 py-8 text-center">{emptyLabel}</p>;
  }
  const max = Math.max(...data.map((d) => Number(d.value) || 0), 1);

  return (
    <div className="space-y-3">
      {data.map((item, idx) => {
        const val = Number(item.value) || 0;
        const pct = Math.max(4, Math.round((val / max) * 100));
        const color = PALETTE[idx % PALETTE.length];
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 truncate pr-2">{item.label}</span>
              <span className="text-navy-900 tabular-nums">{val}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${val === 0 ? 0 : pct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DonutChart({ data = [], centerLabel = 'Total' }) {
  const total = data.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-xs text-slate-400">
        No activity recorded yet.
      </div>
    );
  }

  let cumulative = 0;
  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="transparent"
            stroke="#F1F5F9"
            strokeWidth="14"
          />
          {data.map((item, idx) => {
            const val = Number(item.value) || 0;
            if (val === 0) return null;
            const dash = (val / total) * circumference;
            const offset = -cumulative;
            cumulative += dash;
            return (
              <circle
                key={item.label}
                cx="55"
                cy="55"
                r={radius}
                fill="transparent"
                stroke={PALETTE[idx % PALETTE.length]}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-extrabold text-navy-900">{total}</span>
          <span className="text-[11px] font-medium text-slate-500">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-1 gap-2">
        {data.map((item, idx) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
              />
              <span className="text-slate-600 truncate">{item.label}</span>
            </div>
            <span className="font-bold text-navy-900 tabular-nums ml-2">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MatchGauge({ score = 0, size = 76 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const r = 30;
  const circ = 2 * Math.PI * r;
  const strokeDash = (clamped / 100) * circ;
  const color =
    clamped >= 70 ? '#10B981' : clamped >= 45 ? '#2563EB' : '#8B5CF6';

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 74 74" className="w-full h-full -rotate-90">
        <circle cx="37" cy="37" r={r} fill="none" stroke="#E2E8F0" strokeWidth="7" />
        <circle
          cx="37"
          cy="37"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray={`${strokeDash} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-extrabold text-navy-900 leading-none">
          {Math.round(clamped)}%
        </span>
        <span className="text-[9px] font-semibold text-slate-400 uppercase mt-0.5">Match</span>
      </div>
    </div>
  );
}
