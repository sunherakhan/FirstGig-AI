import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function TagInput({
  label,
  values = [],
  onChange,
  placeholder = 'Type and press Enter',
  suggestions = [],
}) {
  const [input, setInput] = useState('');

  const addTag = (raw) => {
    const parts = String(raw || '')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (!parts.length) return;
    const next = [...values];
    parts.forEach((text) => {
      const exists = next.some((v) => v.toLowerCase() === text.toLowerCase());
      if (!exists) {
        next.push(text);
      }
    });
    onChange(next);
    setInput('');
  };

  const removeTag = (index) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
  };

  const handleBlur = () => {
    if (input.trim()) {
      addTag(input);
    }
  };

  const availableSuggestions = suggestions.filter(
    (s) => !values.some((v) => v.toLowerCase() === s.toLowerCase())
  );

  return (
    <div>
      {label && (
        <label className="block text-sm font-semibold text-navy-900 mb-1.5">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-electric-500/30 focus:border-electric-500"
        />
        <button
          type="button"
          onClick={() => addTag(input)}
          className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2.5">
          {values.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-electric-500/10 text-electric-600 border border-electric-500/20"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(idx)}
                className="hover:text-rose-600 transition-colors"
                aria-label={`Remove ${tag}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {availableSuggestions.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-400 mr-1">Quick add:</span>
          {availableSuggestions.slice(0, 8).map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => addTag(sug)}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 hover:bg-brandpurple-500/10 hover:text-brandpurple-700 transition-colors"
            >
              + {sug}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
