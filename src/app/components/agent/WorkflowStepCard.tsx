import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { WorkflowStep, StepDetail } from '../../stores/agentStore';
import { ThinkingBlock } from './ThinkingBlock';

interface WorkflowStepCardProps {
  steps: WorkflowStep[];
  isCompleted: boolean;
}

const statusIcon: Record<string, React.ReactNode> = {
  pending: (
    <span className="w-3 h-3 rounded-full border-2 border-slate-300 inline-block flex-shrink-0" />
  ),
  running: (
    <span className="w-3 h-3 rounded-full border-2 border-violet-500 border-t-transparent inline-block animate-spin flex-shrink-0" />
  ),
  completed: (
    <svg className="w-3 h-3 text-emerald-500 flex-shrink-0" viewBox="0 0 12 12" fill="none">
      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  failed: (
    <svg className="w-3 h-3 text-red-400 flex-shrink-0" viewBox="0 0 12 12" fill="none">
      <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

const INTENT_TYPE_LABEL: Record<string, string> = {
  read: '查询',
  write: '写操作',
  clarification: '需要确认',
  chat: '对话',
};

/** Returns a short inline hint string from a completed step's detail. */
function getBriefHint(detail: StepDetail | undefined): string | null {
  if (!detail) return null;
  if (detail.type === 'intent') {
    const typeLabel = INTENT_TYPE_LABEL[detail.intentType] ?? detail.intentType;
    const summary = detail.summary.length > 20 ? detail.summary.slice(0, 20) + '…' : detail.summary;
    return `${typeLabel} · ${summary}`;
  }
  if (detail.type === 'retrieval') {
    return `找到 ${detail.totalFound} 个候选`;
  }
  if (detail.type === 'planning') {
    if (detail.decision === 'direct_reply') return '直接回复';
    if (detail.decision === 'tool_call') return `调用工具: ${detail.toolLabel ?? detail.toolName ?? ''}`;
    if (detail.decision === 'clarification') {
      if (detail.clarificationReason) {
        const reason = detail.clarificationReason;
        return reason.length > 24 ? reason.slice(0, 24) + '…' : reason;
      }
      return '需要追问';
    }
  }
  return null;
}

function IntentDetailPanel({ detail }: { detail: Extract<StepDetail, { type: 'intent' }> }) {
  return (
    <div className="flex flex-col gap-1 pt-1">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-slate-400">类型：</span>
        <span className="text-xs bg-violet-50 text-violet-600 px-1.5 py-0.5 rounded-md font-medium">
          {INTENT_TYPE_LABEL[detail.intentType] ?? detail.intentType}
        </span>
      </div>
      <div className="flex items-start gap-1.5">
        <span className="text-xs text-slate-400 flex-shrink-0">理解：</span>
        <span className="text-xs text-slate-600">{detail.summary}</span>
      </div>
      {detail.keywords.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-xs text-slate-400">关键词：</span>
          {detail.keywords.map((kw) => (
            <span key={kw} className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
              {kw}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function RetrievalDetailPanel({ detail }: { detail: Extract<StepDetail, { type: 'retrieval' }> }) {
  return (
    <div className="flex flex-col gap-1 pt-1">
      <span className="text-xs text-slate-400">共找到 {detail.totalFound} 个候选，显示前 {detail.candidates.length} 条：</span>
      <div className="flex flex-col gap-0.5">
        {detail.candidates.map((c, i) => (
          <div key={c.taskId} className="flex items-baseline gap-1.5 py-0.5">
            <span className="text-xs text-slate-300 w-3 flex-shrink-0 text-right">{i + 1}.</span>
            <span className="text-xs text-slate-600 truncate flex-1 min-w-0">{c.title}</span>
            <span className="text-xs text-slate-400 flex-shrink-0">{c.listName}</span>
            {c.dueDate && (
              <span className="text-xs text-slate-400 flex-shrink-0">{c.dueDate}</span>
            )}
            <span className="text-xs text-slate-300 flex-shrink-0 tabular-nums">
              {(c.rerankScore * 100).toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PlanningDetailPanelProps {
  detail: Extract<StepDetail, { type: 'planning' }>;
  step: WorkflowStep;
}

function PlanningDetailPanel({ detail, step }: PlanningDetailPanelProps) {
  const decisionLabel =
    detail.decision === 'direct_reply'
      ? '直接回复'
      : detail.decision === 'clarification'
      ? '发起追问'
      : `调用工具：${detail.toolLabel ?? detail.toolName ?? ''}`;

  return (
    <div className="flex flex-col gap-1.5 pt-1">
      {/* ThinkingBlock nested under this step (completed state) */}
      {step.thinkingText && step.thinkingStatus && (
        <ThinkingBlock
          thinkingText={step.thinkingText}
          status={step.thinkingStatus}
          thinkingMs={step.thinkingMs}
        />
      )}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-400">决策：</span>
        <span className="text-xs text-slate-600">{decisionLabel}</span>
      </div>
      {detail.decision === 'clarification' && detail.clarificationReason && (
        <div className="flex items-start gap-1.5">
          <span className="text-xs text-slate-400 flex-shrink-0">原因：</span>
          <span className="text-xs text-amber-700">{detail.clarificationReason}</span>
        </div>
      )}
      {detail.decision === 'clarification' && detail.candidateCount != null && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400">候选数：</span>
          <span className="text-xs text-slate-600">{detail.candidateCount}</span>
        </div>
      )}
    </div>
  );
}

function StepDetailPanel({ detail, step }: { detail: StepDetail; step: WorkflowStep }) {
  if (detail.type === 'intent') return <IntentDetailPanel detail={detail} />;
  if (detail.type === 'retrieval') return <RetrievalDetailPanel detail={detail} />;
  if (detail.type === 'planning') return <PlanningDetailPanel detail={detail} step={step} />;
  return null;
}

function StepRow({ step, isClarification }: { step: WorkflowStep; isClarification: boolean }) {
  const [detailOpen, setDetailOpen] = useState(false);
  const hasDetail = !!step.detail;
  const hint = getBriefHint(step.detail);
  const hintColor =
    isClarification && step.detail?.type === 'planning'
      ? 'text-amber-600'
      : 'text-slate-400';

  return (
    <div>
      <div
        className={`flex items-center gap-2 py-0.5 rounded ${hasDetail ? 'cursor-pointer hover:bg-slate-50 pr-1' : ''}`}
        onClick={hasDetail ? () => setDetailOpen((v) => !v) : undefined}
        role={hasDetail ? 'button' : undefined}
      >
        <span className="flex items-center justify-center w-4 h-4 flex-shrink-0">
          {statusIcon[step.stepStatus] ?? statusIcon.pending}
        </span>
        <span className="text-xs text-slate-500 flex-shrink-0">{step.label}</span>
        {hint && step.stepStatus === 'completed' && (
          <span className={`text-xs ${hintColor} truncate flex-1 min-w-0`}>{hint}</span>
        )}
        {hasDetail && (
          <ChevronRight
            size={11}
            className={`flex-shrink-0 text-slate-300 transition-transform duration-150 ml-auto ${detailOpen ? 'rotate-90' : ''}`}
            strokeWidth={2}
          />
        )}
      </div>
      {hasDetail && detailOpen && step.detail && (
        <div className="ml-6 pl-2 border-l border-slate-100 pb-1">
          <StepDetailPanel detail={step.detail} step={step} />
        </div>
      )}
    </div>
  );
}

export function WorkflowStepCard({ steps, isCompleted }: WorkflowStepCardProps) {
  const isClarification = steps.some(
    (s) => s.detail?.type === 'planning' && s.detail.decision === 'clarification',
  );

  const [expanded, setExpanded] = useState(isClarification);

  if (steps.length === 0) return null;

  // Processing state: show ALL steps with inline hints and per-step ThinkingBlock
  if (!isCompleted) {
    return (
      <div data-testid="agent-workflow-card" className="flex flex-col gap-0.5 py-1.5 px-1">
        {steps.map((step) => (
          <div key={step.stepKey}>
            <div className="flex items-center gap-2 py-0.5">
              <span className="flex items-center justify-center w-4 h-4 flex-shrink-0">
                {statusIcon[step.stepStatus] ?? statusIcon.pending}
              </span>
              <span className="text-xs text-slate-500 flex-shrink-0">{step.label}</span>
              {step.stepStatus === 'completed' && (() => {
                const hint = getBriefHint(step.detail);
                return hint ? (
                  <span className="text-xs text-slate-400 truncate">{hint}</span>
                ) : null;
              })()}
            </div>
            {/* ThinkingBlock nested under any step that has thinking (per-step, not per-message) */}
            {step.thinkingText && step.thinkingStatus && (
              <div className="ml-6 mt-1">
                <ThinkingBlock
                  thinkingText={step.thinkingText}
                  status={step.thinkingStatus}
                  thinkingMs={step.thinkingMs}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // Completed / failed: collapsible summary
  const hasFailed = steps.some((s) => s.stepStatus === 'failed');
  const summaryText = isClarification
    ? `需要进一步确认 (${steps.length} 步)`
    : hasFailed
    ? `执行遇到问题 (${steps.length} 步)`
    : `已完成思考 (${steps.length} 步)`;
  const summaryColor = isClarification
    ? 'text-amber-500'
    : hasFailed
    ? 'text-red-400'
    : 'text-slate-400';

  return (
    <div data-testid="agent-workflow-card" className="py-0.5">
      {/* Collapsed toggle row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-1.5 px-1 py-1 rounded-md hover:bg-slate-50 transition-colors group w-full text-left"
      >
        <ChevronRight
          size={13}
          className={`flex-shrink-0 transition-transform duration-200 ${expanded ? 'rotate-90' : ''} ${summaryColor}`}
          strokeWidth={2}
        />
        <span className={`text-xs ${summaryColor} group-hover:text-slate-500 transition-colors`}>
          {summaryText}
        </span>
      </button>

      {/* Expanded step list — each step supports a second-level detail toggle */}
      {expanded && (
        <div className="mt-1 ml-1 pl-4 border-l border-slate-100 flex flex-col gap-0.5 py-1">
          {steps.map((step, idx) => (
            <StepRow key={`${step.stepKey}-${idx}`} step={step} isClarification={isClarification} />
          ))}
        </div>
      )}
    </div>
  );
}
