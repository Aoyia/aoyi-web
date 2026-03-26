import { useState, useCallback, useRef, useEffect } from "react";
import { agentApi, ConversationSnapshot, RecentAction } from '../lib/agent/agent-api';
import { SseClient, SseEventEnvelope } from '../lib/agent/sse-client';

export type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'failed';

export type StepDetail =
  | {
      type: 'intent';
      intentType: 'read' | 'write' | 'clarification' | 'chat';
      summary: string;
      keywords: string[];
    }
  | {
      type: 'retrieval';
      totalFound: number;
      candidates: Array<{
        taskId: string;
        title: string;
        listName: string;
        dueDate: string | null;
        rerankScore: number;
        reason: string;
      }>;
    }
  | {
      type: 'planning';
      decision: 'direct_reply' | 'tool_call' | 'clarification';
      toolName?: string;
      toolLabel?: string;
      clarificationReason?: string;
      candidateCount?: number;
    };

export interface WorkflowStep {
  stepKey: string;
  stepStatus: WorkflowStepStatus;
  label: string;
  detail?: StepDetail;
  /** LLM reasoning tokens for this step (per-step, not per-message) */
  thinkingText?: string;
  thinkingStatus?: 'thinking' | 'completed';
  thinkingMs?: number;
  thinkingStartTs?: number;
}

export interface ActionPreview {
  toolName: string;
  previewText: string;
}

export interface ActionResult {
  toolName: string;
  resultSummary: string;
  verification: { passed: boolean; reason: string };
}

export interface EvidenceItem {
  items: string[];
}

export type MessageType =
  | 'plain'
  | 'briefing'
  | 'question'
  | 'result'
  | 'suggestion_card';

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  messageType: MessageType;
  contentText: string;
  contentJson: Record<string, unknown>;
  streamStatus: 'pending' | 'streaming' | 'completed' | 'failed';
  // Derived from SSE events
  workflowSteps?: WorkflowStep[];
  actionPreview?: ActionPreview;
  actionResult?: ActionResult;
  evidence?: string[];
}

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

export interface AgentState {
  sessionId: string | null;
  connectionStatus: ConnectionStatus;
  messages: AgentMessage[];
  recentActions: RecentAction[];
  isProcessing: boolean;
  pendingMessageId: string | null;
  // Current workflow steps for the active turn
  activeSteps: WorkflowStep[];
}

function createInitialState(): AgentState {
  return {
    sessionId: null,
    connectionStatus: 'idle',
    messages: [],
    recentActions: [],
    isProcessing: false,
    pendingMessageId: null,
    activeSteps: [],
  };
}

function mergeWorkflowStep(existing: WorkflowStep, incoming: WorkflowStep): WorkflowStep {
  return {
    ...incoming,
    thinkingText: existing.thinkingText,
    thinkingStatus: existing.thinkingStatus,
    thinkingMs: existing.thinkingMs,
    thinkingStartTs: existing.thinkingStartTs,
  };
}

export function rebuildWorkflowSteps(
  workflowEvents: ConversationSnapshot['messages'][number]['workflowEvents'],
): WorkflowStep[] {
  const steps: WorkflowStep[] = [];

  const ensureStep = (stepKey: string, label?: string) => {
    let step = steps.find((item) => item.stepKey === stepKey);
    if (!step) {
      step = {
        stepKey,
        stepStatus: 'pending',
        label: label ?? stepKey,
      };
      steps.push(step);
    }
    return step;
  };

  for (const event of workflowEvents) {
    const payload = (event.payload ?? {}) as Record<string, unknown>;

    if (event.eventType === 'workflow.step') {
      const step: WorkflowStep = {
        stepKey: (payload.stepKey as string) ?? event.stepKey ?? 'unknown',
        stepStatus: (payload.stepStatus as WorkflowStepStatus) ?? 'pending',
        label: (payload.label as string) ?? event.stepKey ?? '处理中',
        detail: payload.detail as StepDetail | undefined,
      };
      const existingIndex = steps.findIndex((item) => item.stepKey === step.stepKey);
      if (existingIndex >= 0) {
        steps[existingIndex] = mergeWorkflowStep(steps[existingIndex], step);
      } else {
        steps.push(step);
      }
      continue;
    }

    if (event.eventType === 'assistant.thinking.delta') {
      const stepKey = (payload.stepKey as string) ?? event.stepKey;
      if (!stepKey) continue;
      const step = ensureStep(stepKey);
      step.thinkingText = (step.thinkingText ?? '') + ((payload.delta as string) ?? '');
      step.thinkingStatus = 'thinking';
      step.thinkingStartTs = step.thinkingStartTs ?? Date.parse(event.createdAt);
      continue;
    }

    if (event.eventType === 'assistant.thinking.completed') {
      const stepKey = (payload.stepKey as string) ?? event.stepKey;
      if (!stepKey) continue;
      const step = ensureStep(stepKey);
      step.thinkingText = (payload.thinkingText as string) ?? step.thinkingText;
      step.thinkingStatus = 'completed';
      step.thinkingMs = payload.thinkingMs as number | undefined;
    }
  }

  return steps;
}

function extractEvidence(
  workflowEvents: ConversationSnapshot['messages'][number]['workflowEvents'],
): string[] {
  const items = workflowEvents
    .filter((event) => event.eventType === 'evidence.ready')
    .flatMap((event) => {
      const payload = (event.payload ?? {}) as Record<string, unknown>;
      const evidenceItems = payload.evidenceItems;
      return Array.isArray(evidenceItems) ? evidenceItems.filter((item): item is string => typeof item === 'string') : [];
    });

  return Array.from(new Set(items));
}

export function mapSnapshotMessage(
  message: ConversationSnapshot['messages'][number],
): AgentMessage {
  const messageType = (message.messageType as MessageType) ?? 'plain';
  const role = (message.role as AgentMessage['role']) ?? 'assistant';
  const streamStatus = (message.streamStatus as AgentMessage['streamStatus']) ?? 'completed';
  const workflowSteps = rebuildWorkflowSteps(message.workflowEvents ?? []);
  const actionAttempt = message.actionAttempt;
  const actionResult =
    actionAttempt?.executionResult && actionAttempt?.verificationResult
      ? {
          toolName: (actionAttempt.executionResult.toolName as string) ?? actionAttempt.toolName,
          resultSummary: (actionAttempt.executionResult.resultSummary as string) ?? '',
          verification: {
            passed: Boolean(actionAttempt.verificationResult.passed),
            reason: (actionAttempt.verificationResult.reason as string) ?? '',
          },
        }
      : undefined;
  const evidence = extractEvidence(message.workflowEvents ?? []);

  return {
    id: message.messageId,
    role,
    messageType,
    contentText: message.contentText ?? '',
    contentJson: (message.contentJson ?? {}) as Record<string, unknown>,
    streamStatus,
    workflowSteps: workflowSteps.length > 0 ? workflowSteps : undefined,
    actionPreview: actionAttempt?.previewText
      ? {
          toolName: actionAttempt.toolName,
          previewText: actionAttempt.previewText,
        }
      : undefined,
    actionResult,
    evidence: evidence.length > 0 ? evidence : undefined,
  };
}

export function useAgentStore(currentView?: string, selectedTaskId?: string | null, visibleTaskIds?: string[]) {
  const [state, setState] = useState<AgentState>(createInitialState);
  const sseClientRef = useRef<SseClient | null>(null);
  const seenEventIds = useRef<Set<string>>(new Set());
  // Tracks whether an active session already exists so initialize() is idempotent
  const hasActiveSessionRef = useRef(false);

  const addMessage = useCallback((msg: AgentMessage) => {
    setState((s) => ({ ...s, messages: [...s.messages, msg] }));
  }, []);

  const updateLastAssistantMessage = useCallback((updater: (msg: AgentMessage) => AgentMessage) => {
    setState((s) => {
      const msgs = [...s.messages];
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === 'assistant') {
          msgs[i] = updater(msgs[i]);
          break;
        }
      }
      return { ...s, messages: msgs };
    });
  }, []);

  const handleSseEvent = useCallback((envelope: SseEventEnvelope) => {
    // Dedup by eventId (for reconnect replay)
    if (seenEventIds.current.has(envelope.eventId)) return;
    seenEventIds.current.add(envelope.eventId);

    const { payload } = envelope;
    const eventType = payload.eventType as string;

    switch (eventType) {
      case 'session.ready':
        setState((s) => ({ ...s, connectionStatus: 'connected' }));
        hasActiveSessionRef.current = true;
        break;

      case 'conversation.started':
        setState((s) => ({ ...s, isProcessing: true, activeSteps: [] }));
        // Add streaming placeholder
        setState((s) => ({
          ...s,
          messages: [
            ...s.messages,
            {
              id: envelope.messageId ?? `msg_${Date.now()}`,
              role: 'assistant',
              messageType: 'result',
              contentText: '',
              contentJson: {},
              streamStatus: 'streaming',
              workflowSteps: [],
            },
          ],
        }));
        break;

      case 'workflow.step': {
        const step: WorkflowStep = {
          stepKey: payload.stepKey as string,
          stepStatus: payload.stepStatus as WorkflowStepStatus,
          label: payload.label as string,
          detail: payload.detail as StepDetail | undefined,
        };
        // Helper: merge new step data while preserving thinking fields accumulated from SSE events.
        // Without this, workflow.step { completed } would overwrite thinkingText written by
        // assistant.thinking.delta events that arrived before this event.
        const mergeStep = (existing: WorkflowStep, incoming: WorkflowStep): WorkflowStep => ({
          ...incoming,
          thinkingText: existing.thinkingText,
          thinkingStatus: existing.thinkingStatus,
          thinkingMs: existing.thinkingMs,
          thinkingStartTs: existing.thinkingStartTs,
        });
        setState((s) => {
          const steps = [...s.activeSteps];
          const idx = steps.findIndex((st) => st.stepKey === step.stepKey);
          if (idx >= 0) steps[idx] = mergeStep(steps[idx], step);
          else steps.push(step);
          return { ...s, activeSteps: steps };
        });
        updateLastAssistantMessage((msg) => {
          const steps = [...(msg.workflowSteps ?? [])];
          const idx = steps.findIndex((st) => st.stepKey === step.stepKey);
          if (idx >= 0) steps[idx] = mergeStep(steps[idx], step);
          else steps.push(step);
          return { ...msg, workflowSteps: steps };
        });
        break;
      }

      case 'assistant.thinking.delta': {
        const stepKey = payload.stepKey as string;
        const now = Date.now();
        updateLastAssistantMessage((msg) => {
          const steps = (msg.workflowSteps ?? []).map((st) => {
            if (st.stepKey !== stepKey) return st;
            return {
              ...st,
              thinkingText: (st.thinkingText ?? '') + (payload.delta as string ?? ''),
              thinkingStatus: 'thinking' as const,
              thinkingStartTs: st.thinkingStartTs ?? now,
            };
          });
          return { ...msg, workflowSteps: steps };
        });
        break;
      }

      case 'assistant.thinking.completed': {
        const stepKey = payload.stepKey as string;
        updateLastAssistantMessage((msg) => {
          const steps = (msg.workflowSteps ?? []).map((st) => {
            if (st.stepKey !== stepKey) return st;
            return {
              ...st,
              thinkingText: (payload.thinkingText as string) || st.thinkingText,
              thinkingStatus: 'completed' as const,
              thinkingMs: payload.thinkingMs as number | undefined,
            };
          });
          return { ...msg, workflowSteps: steps };
        });
        break;
      }

      case 'assistant.delta':
        updateLastAssistantMessage((msg) => ({
          ...msg,
          contentText: msg.contentText + (payload.delta as string ?? ''),
        }));
        break;

      case 'assistant.message': {
        const msgType = (payload.messageType as MessageType) ?? 'result';
        const contentText = payload.contentText as string ?? '';
        const contentJson = (payload.contentJson as Record<string, unknown>) ?? {};

        if (msgType === 'briefing') {
          // Replace streaming placeholder with briefing card
          setState((s) => {
            const msgs = s.messages.filter((m) => !(m.role === 'assistant' && m.streamStatus === 'streaming'));
            return {
              ...s,
              messages: [
                ...msgs,
                {
                  id: envelope.messageId ?? `msg_${Date.now()}`,
                  role: 'assistant' as const,
                  messageType: 'briefing' as MessageType,
                  contentText,
                  contentJson,
                  streamStatus: 'completed' as const,
                },
              ],
              isProcessing: false,
            };
          });
        } else {
          updateLastAssistantMessage((msg) => ({
            ...msg,
            contentText: contentText || msg.contentText,
            messageType: msgType,
            streamStatus: 'completed',
          }));
        }
        break;
      }

      case 'action.preview':
        updateLastAssistantMessage((msg) => ({
          ...msg,
          actionPreview: {
            toolName: payload.toolName as string,
            previewText: payload.previewText as string,
          },
        }));
        break;

      case 'action.result':
        updateLastAssistantMessage((msg) => ({
          ...msg,
          actionResult: {
            toolName: payload.toolName as string,
            resultSummary: payload.resultSummary as string,
            verification: payload.verification as any,
          },
        }));
        // Refresh recent actions
        agentApi.getRecentActions(10).then(({ items }) => {
          setState((s) => ({ ...s, recentActions: items }));
        }).catch(() => {});
        break;

      case 'evidence.ready':
        updateLastAssistantMessage((msg) => ({
          ...msg,
          evidence: payload.evidenceItems as string[],
        }));
        break;

      case 'error':
        setState((s) => {
          const msgs = [...s.messages];
          // Mark last streaming message as failed, seal its running steps as failed
          for (let i = msgs.length - 1; i >= 0; i--) {
            if (msgs[i].streamStatus === 'streaming') {
              msgs[i] = {
                ...msgs[i],
                streamStatus: 'failed',
                workflowSteps: (msgs[i].workflowSteps ?? []).map((st) =>
                  st.stepStatus === 'running' ? { ...st, stepStatus: 'failed' as WorkflowStepStatus } : st
                ),
              };
              break;
            }
          }
          return {
            ...s,
            messages: [
              ...msgs,
              {
                id: `err_${Date.now()}`,
                role: 'system',
                messageType: 'plain',
                contentText: payload.message as string ?? '操作失败，请重试',
                contentJson: { code: payload.code },
                streamStatus: 'completed',
              },
            ],
            isProcessing: false,
            activeSteps: [],
          };
        });
        break;

      case 'conversation.completed':
        setState((s) => ({ ...s, isProcessing: false, activeSteps: [] }));
        // Seal any steps still showing as running so they render as completed
        updateLastAssistantMessage((msg) => ({
          ...msg,
          workflowSteps: (msg.workflowSteps ?? []).map((st) =>
            st.stepStatus === 'running' ? { ...st, stepStatus: 'completed' as WorkflowStepStatus } : st
          ),
        }));
        break;
    }
  }, [updateLastAssistantMessage]);

  const connectSession = useCallback(async (forceNew: boolean) => {
    // If not forcing a new session and an active session already exists, do nothing.
    // This makes initialize() safe to call multiple times (e.g. after navigating back).
    if (!forceNew && hasActiveSessionRef.current) {
      return;
    }

    hasActiveSessionRef.current = false;

    if (forceNew) {
      // Only clear the conversation when the user explicitly requests a new session
      setState((s) => ({ ...s, connectionStatus: 'connecting', messages: [], activeSteps: [] }));
      seenEventIds.current.clear();
    } else {
      setState((s) => ({ ...s, connectionStatus: 'connecting' }));
    }

    try {
      const session = await agentApi.createSession({ forceNew });
      let snapshot: ConversationSnapshot | null = null;

      if (session.hasHistory) {
        snapshot = await agentApi.getConversation(session.sessionId);
        for (const message of snapshot.messages) {
          for (const event of message.workflowEvents ?? []) {
            seenEventIds.current.add(event.eventId);
          }
        }
      }

      setState((s) => ({
        ...s,
        sessionId: session.sessionId,
        messages: snapshot ? snapshot.messages.map(mapSnapshotMessage) : [],
        isProcessing: snapshot
          ? snapshot.messages.some((msg) => msg.streamStatus === 'streaming')
          : false,
        activeSteps: [],
      }));

      // Load recent actions (non-blocking)
      agentApi.getRecentActions(10)
        .then(({ items }) => setState((s) => ({ ...s, recentActions: items })))
        .catch(() => {});

      // Connect SSE
      const client = new SseClient(session.sessionId);
      client.on('*', handleSseEvent);
      client.setOnDisconnect(() => {
        setState((s) => ({ ...s, connectionStatus: 'disconnected' }));
        hasActiveSessionRef.current = false;
      });
      client.setOnReconnect(() => {
        setState((s) => ({ ...s, connectionStatus: 'connected' }));
        hasActiveSessionRef.current = true;
      });

      sseClientRef.current?.disconnect();
      sseClientRef.current = client;

      await client.connect(snapshot?.lastEventId ?? undefined);
      // connectionStatus and hasActiveSessionRef will be updated by session.ready SSE event
    } catch (e) {
      console.error('Agent initialization failed', e);
      setState((s) => ({ ...s, connectionStatus: 'error' }));
    }
  }, [handleSseEvent]);

  // initialize is idempotent: skips entirely if a session is already active
  const initialize = useCallback(() => connectSession(false), [connectSession]);

  // newSession is the only entry point that clears messages and forces a new session
  const newSession = useCallback(() => connectSession(true), [connectSession]);

  const sendMessage = useCallback(async (text: string) => {
    const { sessionId } = state;
    if (!sessionId || !text.trim()) return;

    // Optimistically add user message
    addMessage({
      id: `user_${Date.now()}`,
      role: 'user',
      messageType: 'plain',
      contentText: text,
      contentJson: {},
      streamStatus: 'completed',
    });

    try {
      setState((s) => ({ ...s, isProcessing: true }));
      await agentApi.sendMessage({
        sessionId,
        text,
        currentView,
        selectedTaskId,
        visibleTaskIds,
      });
    } catch (e) {
      console.error('Send message failed', e);
      setState((s) => ({ ...s, isProcessing: false }));
    }
  }, [state, addMessage, currentView, selectedTaskId, visibleTaskIds]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sseClientRef.current?.disconnect();
    };
  }, []);

  return { state, initialize, newSession, sendMessage };
}
