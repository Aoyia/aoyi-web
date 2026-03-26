import { useState } from 'react';
import { RecentAction } from '../../lib/agent/agent-api';

interface RecentActionCardProps {
  actions: RecentAction[];
}

export function RecentActionCard({ actions }: RecentActionCardProps) {
  const [collapsed, setCollapsed] = useState(true);

  if (!actions.length) return null;

  return (
    <div data-testid="agent-recent-actions" className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
      <button
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">🔄</span>
          <span className="text-sm font-medium text-slate-600">最近修改</span>
          <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{actions.length}</span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${collapsed ? '' : 'rotate-180'}`}
          viewBox="0 0 16 16" fill="none"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {!collapsed && (
        <div className="divide-y divide-slate-100">
          {actions.map((a) => (
            <div key={a.actionId} className="flex items-center justify-between px-5 py-2.5 gap-3">
              <p className="text-xs text-slate-600 flex-1 truncate">{a.previewText}</p>
              <span
                className={`text-xs flex-shrink-0 px-2 py-0.5 rounded-full ${
                  a.status === 'succeeded'
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-500'
                }`}
              >
                {a.status === 'succeeded' ? '成功' : '失败'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
