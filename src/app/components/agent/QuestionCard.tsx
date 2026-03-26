
import { WorkflowStepCard } from './WorkflowStepCard';
import { AgentMessage } from '../../stores/agentStore';

interface QuestionCardProps {
  message: AgentMessage;
}

export function QuestionCard({ message }: QuestionCardProps) {
  return (
    <div data-testid="agent-question-card" className="flex flex-col gap-2">
      {/* Workflow steps — isCompleted=true so clarification detail is visible.
          ThinkingBlock is nested inside each step that has thinkingText (per-step). */}
      {message.workflowSteps && message.workflowSteps.length > 0 && (
        <WorkflowStepCard steps={message.workflowSteps} isCompleted={true} />
      )}

      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 shadow-sm">
        <div className="flex items-start gap-2.5">
          <span className="text-base mt-0.5 flex-shrink-0">❓</span>
          <p className="text-sm text-amber-800 leading-relaxed whitespace-pre-wrap">
            {message.contentText}
          </p>
        </div>
      </div>
    </div>
  );
}
