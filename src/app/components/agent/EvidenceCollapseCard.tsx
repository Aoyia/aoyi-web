import { useState } from 'react';

interface EvidenceCollapseCardProps {
  items: string[];
}

export function EvidenceCollapseCard({ items }: EvidenceCollapseCardProps) {
  const [open, setOpen] = useState(false);

  if (!items?.length) return null;

  return (
    <div data-testid="agent-evidence-card" className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-xs text-slate-500 font-medium">为什么这样判断</span>
        <svg
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 14 14" fill="none"
        >
          <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="px-4 py-3 bg-white space-y-1.5">
          {items.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-xs text-slate-400 mt-0.5 flex-shrink-0">•</span>
              <p className="text-xs text-slate-600 leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
