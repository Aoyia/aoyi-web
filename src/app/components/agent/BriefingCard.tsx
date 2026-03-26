import { useState } from 'react';
import { SuggestionChipRow } from './SuggestionChipRow';

interface BriefingCardProps {
  contentText: string;
  contentJson: Record<string, unknown>;
  onSuggestionClick: (text: string) => void;
}

export function BriefingCard({ contentText, contentJson, onSuggestionClick }: BriefingCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const suggestions = (contentJson.suggestions as string[]) ?? [];
  const summary = contentJson.summary as Record<string, number> | undefined;

  return (
    <div data-testid="agent-briefing-card" className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">📋</span>
          <span className="text-sm font-medium text-slate-700">今日简报</span>
          {summary && (
            <div className="flex items-center gap-2 ml-2">
              {summary.todayCount !== undefined && (
                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                  今日 {summary.todayCount}
                </span>
              )}
              {(summary.overdueCount as number) > 0 && (
                <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full">
                  逾期 {summary.overdueCount}
                </span>
              )}
              {(summary.highPriorityCount as number) > 0 && (
                <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">
                  高优 {summary.highPriorityCount}
                </span>
              )}
            </div>
          )}
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${collapsed ? '-rotate-90' : ''}`}
          viewBox="0 0 16 16" fill="none"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {!collapsed && (
        <div className="px-5 pb-4 space-y-3">
          <p className="text-sm text-slate-600 leading-relaxed">{contentText}</p>
          {suggestions.length > 0 && (
            <SuggestionChipRow suggestions={suggestions} onSelect={onSuggestionClick} />
          )}
        </div>
      )}
    </div>
  );
}
