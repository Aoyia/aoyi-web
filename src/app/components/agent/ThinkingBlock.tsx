import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

interface ThinkingBlockProps {
  thinkingText: string;
  status: 'thinking' | 'completed';
  thinkingMs?: number;
}

export function ThinkingBlock({ thinkingText, status, thinkingMs }: ThinkingBlockProps) {
  const [expanded, setExpanded] = useState(false);

  if (!thinkingText) return null;

  const durationLabel =
    thinkingMs != null
      ? `思考了 ${(thinkingMs / 1000).toFixed(1)}s`
      : '已完成思考';

  if (status === 'thinking') {
    return (
      <div className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100">
          <span className="w-3 h-3 rounded-full border-2 border-violet-400 border-t-transparent inline-block animate-spin flex-shrink-0" />
          <span className="text-xs text-slate-500 font-medium">思考中…</span>
        </div>
        {/* Streaming thinking content — no scroll, full height */}
        <div className="px-3 py-2">
          <p className="text-xs text-slate-400 font-mono leading-relaxed whitespace-pre-wrap break-words">
            {thinkingText}
            <span className="inline-block w-1 h-3 ml-0.5 bg-slate-400 rounded-sm animate-pulse align-middle" />
          </p>
        </div>
      </div>
    );
  }

  // Completed state: collapsible, full-height when expanded
  return (
    <div className="bg-slate-50 border border-slate-100 rounded-xl overflow-hidden">
      {/* Collapsed toggle row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-1.5 px-3 py-2 hover:bg-slate-100 transition-colors text-left"
      >
        <ChevronRight
          size={13}
          className={`flex-shrink-0 text-slate-400 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
          strokeWidth={2}
        />
        <span className="text-xs text-slate-400 group-hover:text-slate-500 transition-colors">
          {durationLabel}
        </span>
      </button>

      {/* Expanded content — no max-height, no scroll */}
      {expanded && (
        <div className="px-3 pb-3 border-t border-slate-100">
          <p className="text-xs text-slate-400 font-mono leading-relaxed whitespace-pre-wrap break-words pt-2">
            {thinkingText}
          </p>
        </div>
      )}
    </div>
  );
}
