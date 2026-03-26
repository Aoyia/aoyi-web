
import { ActionResult } from '../../stores/agentStore';

interface ActionResultCardProps {
  result: ActionResult;
}

export function ActionResultCard({ result }: ActionResultCardProps) {
  const passed = result.verification?.passed !== false;

  return (
    <div
      data-testid="agent-action-result"
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 border ${
        passed
          ? 'bg-emerald-50 border-emerald-200'
          : 'bg-red-50 border-red-200'
      }`}
    >
      <span className="flex-shrink-0 mt-0.5">
        {passed ? (
          <svg className="w-4 h-4 text-emerald-500" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l4 4 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg className="w-4 h-4 text-red-400" viewBox="0 0 16 16" fill="none">
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <div>
        <p className={`text-xs font-medium ${passed ? 'text-emerald-700' : 'text-red-600'}`}>
          {result.resultSummary}
        </p>
        {result.verification?.reason && (
          <p className="text-xs text-slate-500 mt-0.5">{result.verification.reason}</p>
        )}
      </div>
    </div>
  );
}
