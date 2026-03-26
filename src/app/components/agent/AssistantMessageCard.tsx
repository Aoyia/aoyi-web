
import { AgentMessage } from '../../stores/agentStore';
import { WorkflowStepCard } from './WorkflowStepCard';
import { ActionPreviewCard } from './ActionPreviewCard';
import { ActionResultCard } from './ActionResultCard';
import { EvidenceCollapseCard } from './EvidenceCollapseCard';

interface AssistantMessageCardProps {
  message: AgentMessage;
}

export function AssistantMessageCard({ message }: AssistantMessageCardProps) {
  const isStreaming = message.streamStatus === 'streaming';
  const isFailed = message.streamStatus === 'failed';
  const isCompleted = message.streamStatus === 'completed' || isFailed;

  return (
    <div data-testid="agent-assistant-message" className="flex flex-col gap-2">
      {/* Workflow steps — ThinkingBlock is nested inside each step that has thinkingText */}
      {message.workflowSteps && message.workflowSteps.length > 0 && (
        <WorkflowStepCard
          steps={message.workflowSteps}
          isCompleted={isCompleted}
        />
      )}

      {/* Action preview */}
      {message.actionPreview && (
        <ActionPreviewCard preview={message.actionPreview} />
      )}

      {/* Main message */}
      {(message.contentText || isStreaming) && (
        <div
          className={`bg-white rounded-2xl px-5 py-4 shadow-sm border ${
            isFailed ? 'border-red-200 bg-red-50' : 'border-slate-100'
          }`}
        >
          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {message.contentText}
            {isStreaming && (
              <span className="inline-block w-1 h-4 ml-0.5 bg-violet-500 rounded-sm animate-pulse align-middle" />
            )}
          </div>
        </div>
      )}

      {/* Action result */}
      {message.actionResult && (
        <ActionResultCard result={message.actionResult} />
      )}

      {/* Evidence */}
      {message.evidence && message.evidence.length > 0 && (
        <EvidenceCollapseCard items={message.evidence} />
      )}
    </div>
  );
}
