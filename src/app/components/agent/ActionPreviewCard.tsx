
import { ActionPreview } from '../../stores/agentStore';

interface ActionPreviewCardProps {
  preview: ActionPreview;
}

export function ActionPreviewCard({ preview }: ActionPreviewCardProps) {
  return (
    <div data-testid="agent-action-preview" className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
      <span className="w-5 h-5 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
        <svg className="w-3 h-3 text-violet-600" viewBox="0 0 12 12" fill="none">
          <path d="M6 2v4l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </span>
      <span className="text-xs text-slate-600">{preview.previewText}</span>
    </div>
  );
}
