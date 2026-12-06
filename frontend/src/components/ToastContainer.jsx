import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const STYLES = {
  success: {
    wrap: 'bg-emerald-950/95 border-emerald-500/40 text-emerald-50',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
  },
  error: {
    wrap: 'bg-rose-950/95 border-rose-500/40 text-rose-50',
    icon: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
  },
  info: {
    wrap: 'bg-navy-900/95 border-electric-500/40 text-slate-50',
    icon: <Info className="w-5 h-5 text-electric-400 shrink-0" />,
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const style = STYLES[t.type] || STYLES.info;
        return (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md transition-all ${style.wrap}`}
          >
            {style.icon}
            <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
