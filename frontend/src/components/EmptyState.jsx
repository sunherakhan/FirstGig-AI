import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl p-10 text-center flex flex-col items-center justify-center shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-electric-500/10 to-brandpurple-500/10 border border-electric-500/20 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-electric-600" />
      </div>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
