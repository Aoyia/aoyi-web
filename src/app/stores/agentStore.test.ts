import { describe, expect, it } from 'vitest';
import { mapSnapshotMessage } from './agentStore';

describe('agentStore snapshot mapping', () => {
  it('rebuilds workflow, preview, result and evidence from a persisted assistant message', () => {
    const mapped = mapSnapshotMessage({
      messageId: 'msg-1',
      role: 'assistant',
      messageType: 'result',
      contentText: '已将周报的截止日期改到明天。',
      contentJson: {},
      streamStatus: 'completed',
      createdAt: '2026-03-26T08:00:00.000Z',
      workflowEvents: [
        {
          eventId: 'evt-1',
          messageId: 'msg-1',
          sequence: 1,
          eventType: 'workflow.step',
          stepKey: 'intent_understanding',
          payload: {
            eventType: 'workflow.step',
            stepKey: 'intent_understanding',
            stepStatus: 'completed',
            label: '意图理解完成',
            detail: {
              type: 'intent',
              intentType: 'write',
              summary: '修改周报截止日期',
              keywords: ['周报', '明天'],
            },
          },
          createdAt: '2026-03-26T08:00:00.000Z',
        },
        {
          eventId: 'evt-2',
          messageId: 'msg-1',
          sequence: 2,
          eventType: 'workflow.step',
          stepKey: 'planning',
          payload: {
            eventType: 'workflow.step',
            stepKey: 'planning',
            stepStatus: 'completed',
            label: '规划完成',
            detail: {
              type: 'planning',
              decision: 'tool_call',
              toolName: 'update_task_due_date',
              toolLabel: '修改截止日期',
            },
          },
          createdAt: '2026-03-26T08:00:01.000Z',
        },
        {
          eventId: 'evt-3',
          messageId: 'msg-1',
          sequence: 3,
          eventType: 'assistant.thinking.delta',
          stepKey: 'planning',
          payload: {
            eventType: 'assistant.thinking.delta',
            stepKey: 'planning',
            delta: '先匹配唯一任务，再执行日期修改。',
          },
          createdAt: '2026-03-26T08:00:01.200Z',
        },
        {
          eventId: 'evt-4',
          messageId: 'msg-1',
          sequence: 4,
          eventType: 'assistant.thinking.completed',
          stepKey: 'planning',
          payload: {
            eventType: 'assistant.thinking.completed',
            stepKey: 'planning',
            thinkingText: '先匹配唯一任务，再执行日期修改。',
            thinkingMs: 860,
          },
          createdAt: '2026-03-26T08:00:02.000Z',
        },
        {
          eventId: 'evt-5',
          messageId: 'msg-1',
          sequence: 5,
          eventType: 'evidence.ready',
          stepKey: null,
          payload: {
            eventType: 'evidence.ready',
            evidenceItems: ['命中了唯一任务“周报”', '当前视图为今天，任务仍未完成'],
          },
          createdAt: '2026-03-26T08:00:03.000Z',
        },
      ],
      actionAttempt: {
        attemptId: 'attempt-1',
        toolName: 'update_task_due_date',
        previewText: '即将把“周报”的截止日期改到 2026-03-27。',
        status: 'succeeded',
        executionResult: {
          toolName: 'update_task_due_date',
          resultSummary: '已将截止日期改到 2026-03-27',
        },
        verificationResult: {
          passed: true,
          reason: '数据库读回结果与计划一致',
        },
        failureReason: null,
        createdAt: '2026-03-26T08:00:02.100Z',
        finishedAt: '2026-03-26T08:00:02.400Z',
      },
    });

    expect(mapped.workflowSteps).toHaveLength(2);
    expect(mapped.workflowSteps?.[1]).toMatchObject({
      stepKey: 'planning',
      thinkingText: '先匹配唯一任务，再执行日期修改。',
      thinkingStatus: 'completed',
      thinkingMs: 860,
    });
    expect(mapped.actionPreview).toEqual({
      toolName: 'update_task_due_date',
      previewText: '即将把“周报”的截止日期改到 2026-03-27。',
    });
    expect(mapped.actionResult).toEqual({
      toolName: 'update_task_due_date',
      resultSummary: '已将截止日期改到 2026-03-27',
      verification: {
        passed: true,
        reason: '数据库读回结果与计划一致',
      },
    });
    expect(mapped.evidence).toEqual([
      '命中了唯一任务“周报”',
      '当前视图为今天，任务仍未完成',
    ]);
  });
});
