import { format } from 'date-fns';
import { describe, expect, it } from 'vitest';
import { makeTask } from '../../test/fixtures/app';
import {
  buildMonthCalendarWeeks,
  compareCalendarTasks,
  getMonthCalendarRange,
  getWeekdayLabels,
  moveMonth,
} from './month-calendar';

describe('month-calendar', () => {
  it('builds a sunday-first calendar range with adjacent month days', () => {
    const { start, end } = getMonthCalendarRange(new Date('2026-04-20T12:00:00'));

    expect(format(start, 'yyyy-MM-dd')).toBe('2026-03-29');
    expect(format(end, 'yyyy-MM-dd')).toBe('2026-05-02');
  });

  it('sorts tasks by completed state, time, then priority', () => {
    const tasks = [
      makeTask({ id: 'done', title: '已完成', dueDate: '2026-03-20', dueTime: '08:00', completed: true }),
      makeTask({ id: 'late', title: '晚点任务', dueDate: '2026-03-20', dueTime: '10:00', priority: 3 }),
      makeTask({ id: 'early-low', title: '早点低优', dueDate: '2026-03-20', dueTime: '08:00', priority: 1 }),
      makeTask({ id: 'early-high', title: '早点高优', dueDate: '2026-03-20', dueTime: '08:00', priority: 3 }),
      makeTask({ id: 'all-day', title: '全天任务', dueDate: '2026-03-20', dueTime: null, priority: 3 }),
    ];

    const sorted = [...tasks].sort(compareCalendarTasks);

    expect(sorted.map(task => task.id)).toEqual(['early-high', 'early-low', 'late', 'all-day', 'done']);
  });

  it('builds visible tasks and hidden count for each day cell', () => {
    const tasks = [
      makeTask({ id: 't1', title: '任务1', dueDate: '2026-04-20', dueTime: '08:00' }),
      makeTask({ id: 't2', title: '任务2', dueDate: '2026-04-20', dueTime: '09:00' }),
      makeTask({ id: 't3', title: '任务3', dueDate: '2026-04-20', dueTime: '10:00' }),
      makeTask({ id: 't4', title: '任务4', dueDate: '2026-03-29', dueTime: '08:00' }),
    ];

    const weeks = buildMonthCalendarWeeks(new Date('2026-04-20T12:00:00'), tasks, {
      showCompleted: true,
      visibleTaskLimit: 2,
    });

    const april20 = weeks.flatMap(week => week.days).find(day => day.key === '2026-04-20');
    const march29 = weeks.flatMap(week => week.days).find(day => day.key === '2026-03-29');

    expect(april20?.visibleTasks.map(task => task.id)).toEqual(['t1', 't2']);
    expect(april20?.hiddenCount).toBe(1);
    expect(march29?.tasks.map(task => task.id)).toEqual(['t4']);
    expect(march29?.inCurrentMonth).toBe(false);
  });

  it('hides completed tasks when the filter is off', () => {
    const tasks = [
      makeTask({ id: 'done', title: '已完成', dueDate: '2026-03-20', completed: true }),
      makeTask({ id: 'open', title: '未完成', dueDate: '2026-03-20', completed: false }),
    ];

    const weeks = buildMonthCalendarWeeks(new Date('2026-03-20T12:00:00'), tasks, {
      showCompleted: false,
      visibleTaskLimit: 2,
    });

    const march20 = weeks.flatMap(week => week.days).find(day => day.key === '2026-03-20');

    expect(march20?.tasks.map(task => task.id)).toEqual(['open']);
  });

  it('returns stable weekday labels and can move month', () => {
    expect(getWeekdayLabels()).toEqual(['周日', '周一', '周二', '周三', '周四', '周五', '周六']);
    expect(moveMonth(new Date('2026-03-20T12:00:00'), 1).toISOString().slice(0, 10)).toBe('2026-04-20');
  });
});
