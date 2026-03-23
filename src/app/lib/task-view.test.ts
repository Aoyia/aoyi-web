import { describe, expect, it } from 'vitest';
import { makeTask } from '../../test/fixtures/app';
import { buildMonthTaskGroups, filterTasksByView, formatMonthGroupTitle } from './task-view';

describe('task-view', () => {
  const now = new Date('2026-03-20T09:00:00');

  it('filters tasks for the current month view', () => {
    const tasks = [
      makeTask({ id: 'month-1', title: '本月任务1', dueDate: '2026-03-01' }),
      makeTask({ id: 'month-2', title: '本月任务2', dueDate: '2026-03-31' }),
      makeTask({ id: 'next', title: '下月任务', dueDate: '2026-04-01' }),
      makeTask({ id: 'none', title: '无日期任务', dueDate: null }),
    ];

    const filtered = filterTasksByView(tasks, 'month', now);

    expect(filtered.map(task => task.id)).toEqual(['month-1', 'month-2']);
  });

  it('keeps today tasks and overdue incomplete tasks in the today view', () => {
    const tasks = [
      makeTask({ id: 'today', dueDate: '2026-03-20' }),
      makeTask({ id: 'overdue-open', dueDate: '2026-03-18', completed: false }),
      makeTask({ id: 'overdue-done', dueDate: '2026-03-18', completed: true, completedAt: '2026-03-19T10:00:00.000Z' }),
      makeTask({ id: 'future', dueDate: '2026-03-24' }),
    ];

    const filtered = filterTasksByView(tasks, 'today', now);

    expect(filtered.map(task => task.id)).toEqual(['today', 'overdue-open']);
  });

  it('builds month groups in date order and sorts items inside a day', () => {
    const tasks = [
      makeTask({
        id: 'p1',
        title: '低优先级早时间',
        dueDate: '2026-03-20',
        dueTime: '08:00',
        priority: 1,
        createdAt: '2026-03-19T09:00:00.000Z',
      }),
      makeTask({
        id: 'p2',
        title: '高优先级晚时间',
        dueDate: '2026-03-20',
        dueTime: '10:00',
        priority: 3,
        createdAt: '2026-03-19T08:00:00.000Z',
      }),
      makeTask({
        id: 'done',
        title: '已完成任务',
        dueDate: '2026-03-20',
        dueTime: '07:00',
        completed: true,
        completedAt: '2026-03-20T07:30:00.000Z',
      }),
      makeTask({
        id: 'other-day',
        title: '其他日期任务',
        dueDate: '2026-03-25',
      }),
      makeTask({
        id: 'other-month',
        title: '下月任务',
        dueDate: '2026-04-02',
      }),
    ];

    const groups = buildMonthTaskGroups(tasks, now);

    expect(groups.map(group => group.key)).toEqual(['2026-03-20', '2026-03-25']);
    expect(groups[0].title).toBe(formatMonthGroupTitle('2026-03-20', now));
    expect(groups[0].tasks.map(task => task.id)).toEqual(['p2', 'p1', 'done']);
  });
});
