import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { MouseEvent as ReactMouseEvent, RefObject } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Filter,
  Flag,
  Plus,
  X,
} from 'lucide-react';
import { format, parseISO, startOfMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { toast } from 'sonner';
import { useTaskContext } from '../context/TaskContext';
import { apiPreferences } from '../lib/api';
import {
  buildMonthCalendarWeeks,
  getMonthTitle,
  getTasksForDate,
  getWeekdayLabels,
  moveMonth,
} from '../lib/month-calendar';
import type { Priority, Task, TaskList } from '../types';

interface MonthCalendarViewProps {
  selectedTaskId: string | null;
  onTaskSelect: (id: string | null) => void;
  onModeChange?: (mode: 'grid' | 'day') => void;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  0: 'text-slate-300',
  1: 'text-blue-400',
  2: 'text-amber-400',
  3: 'text-red-500',
};

interface QuickPanelState {
  taskId: string;
  position: { x: number; y: number };
}

function clampPosition(
  position: { x: number; y: number },
  container: HTMLElement | null,
  size = { width: 360, height: 320 },
) {
  if (!container) return position;
  const rect = container.getBoundingClientRect();
  const padding = 12;

  return {
    x: Math.min(Math.max(position.x, padding), Math.max(padding, rect.width - size.width - padding)),
    y: Math.min(Math.max(position.y, padding), Math.max(padding, rect.height - size.height - padding)),
  };
}

function getEventPosition(event: ReactMouseEvent, container: HTMLElement | null) {
  if (!container) return { x: event.clientX, y: event.clientY };
  const rect = container.getBoundingClientRect();
  return clampPosition(
    {
      x: event.clientX - rect.left + 12,
      y: event.clientY - rect.top + 12,
    },
    container,
  );
}

function getDefaultListId(lists: TaskList[]) {
  return lists.find(list => list.name === '收件箱')?.id ?? lists[0]?.id ?? '';
}

function MonthTaskCreateDialog({
  dateKey,
  lists,
  onClose,
  onSubmit,
}: {
  dateKey: string;
  lists: TaskList[];
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    listId: string;
    dueDate: string;
    dueTime: string | null;
    priority: Priority;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [listId, setListId] = useState(getDefaultListId(lists));
  const [dueDate, setDueDate] = useState(dateKey);
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>(0);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        listId,
        dueDate,
        dueTime: dueTime || null,
        priority,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/8 px-6 backdrop-blur-[6px]" onClick={onClose}>
      <div
        data-testid="month-create-dialog"
        className="w-full max-w-md rounded-[22px] border border-white/70 bg-white/84 shadow-[0_18px_48px_rgba(15,23,42,0.14)] backdrop-blur-xl"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-5">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-800">新建任务</h3>
            <p className="mt-1 text-sm text-slate-400">
              {format(parseISO(dueDate), 'yyyy年M月d日 EEEE', { locale: zhCN })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <input
            autoFocus
            data-testid="month-create-title"
            value={title}
            onChange={event => setTitle(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') void handleSubmit();
              if (event.key === 'Escape') onClose();
            }}
            placeholder="任务标题"
            className="w-full rounded-[18px] border border-slate-200/85 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
          />

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="text-xs text-slate-500">日期</span>
              <input
                data-testid="month-create-date"
                type="date"
                value={dueDate}
                onChange={event => setDueDate(event.target.value)}
                className="w-full rounded-[18px] border border-slate-200/85 bg-white/80 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs text-slate-500">时间</span>
              <input
                data-testid="month-create-time"
                type="time"
                value={dueTime}
                onChange={event => setDueTime(event.target.value)}
                className="w-full rounded-[18px] border border-slate-200/85 bg-white/80 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs text-slate-500">清单</span>
            <select
              data-testid="month-create-list"
              value={listId}
              onChange={event => setListId(event.target.value)}
              className="w-full rounded-[18px] border border-slate-200/85 bg-white/80 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
            >
              {lists.map(list => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1.5">
            <span className="text-xs text-slate-500">优先级</span>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map(value => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPriority(value as Priority)}
                  className={`rounded-[16px] border px-2 py-2 text-xs transition-colors ${
                    priority === value
                      ? 'border-slate-300 bg-slate-100 text-slate-700'
                      : 'border-slate-200/85 bg-white/80 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {value === 0 ? '无' : value === 1 ? '低' : value === 2 ? '中' : '高'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 rounded-b-[22px] border-t border-slate-200/70 bg-white/55 px-6 py-4 backdrop-blur-sm">
          <button
            onClick={onClose}
            className="rounded-full border border-slate-200/90 bg-white/80 px-4 py-2 text-sm text-slate-500 transition-colors hover:bg-white"
          >
            取消
          </button>
          <button
            onClick={() => void handleSubmit()}
            data-testid="month-create-submit"
            disabled={!title.trim() || submitting}
            className="rounded-full bg-slate-800 px-4 py-2 text-sm text-white transition-colors hover:bg-slate-900 disabled:opacity-40"
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
}

function MonthTaskQuickPanel({
  task,
  lists,
  position,
  onClose,
  onUpdate,
  containerRef,
}: {
  task: Task;
  lists: TaskList[];
  position: { x: number; y: number };
  onClose: () => void;
  onUpdate: (task: Task) => Promise<void>;
  containerRef: RefObject<HTMLDivElement>;
}) {
  const [localTask, setLocalTask] = useState<Task>(task);
  const [panelPosition, setPanelPosition] = useState(position);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; left: number; top: number } | null>(null);

  useEffect(() => {
    setLocalTask(task);
  }, [task]);

  useEffect(() => {
    setPanelPosition(clampPosition(position, containerRef.current));
  }, [position, containerRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const onMouseDown = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [onClose]);

  const persistChange = (nextTask: Task) => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      void onUpdate(nextTask).catch(() => {
        toast.error('保存任务失败');
      });
    }, 300);
  };

  const handleChange = (updates: Partial<Task>) => {
    setLocalTask(prev => {
      const next = { ...prev, ...updates };
      persistChange(next);
      return next;
    });
  };

  const onDragMove = (event: MouseEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    setPanelPosition(
      clampPosition(
        {
          x: drag.left + (event.clientX - drag.startX),
          y: drag.top + (event.clientY - drag.startY),
        },
        containerRef.current,
      ),
    );
  };

  const onDragEnd = () => {
    dragStateRef.current = null;
    window.removeEventListener('mousemove', onDragMove);
    window.removeEventListener('mouseup', onDragEnd);
  };

  const startDrag = (event: ReactMouseEvent) => {
    event.preventDefault();
    dragStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      left: panelPosition.x,
      top: panelPosition.y,
    };
    window.addEventListener('mousemove', onDragMove);
    window.addEventListener('mouseup', onDragEnd);
  };

  const currentList = lists.find(list => list.id === localTask.listId);

  return (
    <div
      ref={panelRef}
      data-testid="month-quick-panel"
      className="absolute z-20 w-[360px] rounded-[22px] border border-white/70 bg-white/82 shadow-[0_18px_48px_rgba(15,23,42,0.18)] backdrop-blur-xl"
      style={{ left: panelPosition.x, top: panelPosition.y }}
      onClick={event => event.stopPropagation()}
    >
      <div
        className="flex cursor-move items-center justify-between gap-3 border-b border-slate-200/70 px-5 py-4"
        onMouseDown={startDrag}
      >
        <div className="min-w-0">
          <p className="text-xs text-slate-400">{currentList?.name ?? '收件箱'}</p>
          <p className="truncate text-sm font-medium text-slate-700">任务详情</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={15} />
        </button>
      </div>

      <div className="space-y-4 px-5 py-5">
        <div className="flex items-start gap-3">
          <button
            onClick={() =>
              handleChange({
                completed: !localTask.completed,
                completedAt: !localTask.completed ? new Date().toISOString() : null,
              })
            }
            className={`mt-0.5 transition-colors ${
              localTask.completed ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'
            }`}
          >
            {localTask.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
          </button>
          <input
            value={localTask.title}
            onChange={event => handleChange({ title: event.target.value })}
            className={`flex-1 bg-transparent text-sm outline-none ${
              localTask.completed ? 'text-slate-400 line-through' : 'text-slate-700'
            }`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5">
            <span className="text-xs text-slate-500">日期</span>
            <input
              type="date"
              value={localTask.dueDate ?? ''}
              onChange={event => handleChange({ dueDate: event.target.value || null })}
                className="w-full rounded-[16px] border border-slate-200/85 bg-white/70 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
              />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs text-slate-500">时间</span>
            <input
              type="time"
              value={localTask.dueTime ?? ''}
              onChange={event => handleChange({ dueTime: event.target.value || null })}
                className="w-full rounded-[16px] border border-slate-200/85 bg-white/70 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
              />
          </label>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs text-slate-500">优先级</span>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map(value => (
              <button
                key={value}
                type="button"
                onClick={() => handleChange({ priority: value as Priority })}
                className={`rounded-[16px] border px-2 py-2 text-xs transition-colors ${
                  localTask.priority === value
                    ? 'border-slate-300 bg-slate-100 text-slate-700'
                    : 'border-slate-200/85 bg-white/70 text-slate-500 hover:border-slate-300'
                }`}
              >
                {value === 0 ? '无' : value === 1 ? '低' : value === 2 ? '中' : '高'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DayTaskListView({
  date,
  tasks,
  selectedTaskId,
  onBack,
  onTaskClick,
}: {
  date: Date;
  tasks: Task[];
  selectedTaskId: string | null;
  onBack: () => void;
  onTaskClick: (taskId: string) => void;
}) {
  return (
    <div data-testid="month-day-view" className="flex min-h-0 flex-1 flex-col bg-[linear-gradient(180deg,#F6F7F9_0%,#F3F4F6_100%)]">
      <div className="flex items-center gap-3 px-6 pb-4 pt-8">
        <button
          onClick={onBack}
          data-testid="month-day-back"
          className="rounded-full border border-white/70 bg-white/72 px-3.5 py-2 text-sm text-slate-600 shadow-[0_4px_14px_rgba(15,23,42,0.06)] backdrop-blur-md transition-colors hover:bg-white/90"
        >
          返回月视图
        </button>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-800">
            {format(date, 'yyyy年M月d日 EEEE', { locale: zhCN })}
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">{tasks.length} 个任务</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <div className="space-y-2 rounded-[20px] border border-slate-200/85 bg-white/78 p-3 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-lg">
          {tasks.map(task => (
            <button
              key={task.id}
              onClick={() => onTaskClick(task.id)}
              data-testid={`day-task-${task.id}`}
              className={`w-full rounded-2xl border px-4 py-3 text-left transition-colors ${
                selectedTaskId === task.id
                  ? 'border-slate-300 bg-slate-100/90'
                  : 'border-slate-200/80 bg-white/90 hover:bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1 ${task.completed ? 'text-indigo-400' : 'text-slate-300'}`}>
                  {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {task.priority > 0 && (
                      <Flag size={12} className={`${PRIORITY_COLORS[task.priority]} fill-current flex-shrink-0`} />
                    )}
                    <span className={`truncate text-sm ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {task.title}
                    </span>
                  </div>
                  {task.dueTime && (
                    <p className="mt-1 text-xs text-slate-400">{task.dueTime}</p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MonthCalendarView({ selectedTaskId, onTaskSelect, onModeChange }: MonthCalendarViewProps) {
  const { tasks, lists, addTask, updateTask } = useTaskContext();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const monthScrollTopRef = useRef(0);

  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()));
  const [mode, setMode] = useState<'calendar' | 'day'>('calendar');
  const [dayViewDate, setDayViewDate] = useState<Date | null>(null);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [createDialogDate, setCreateDialogDate] = useState<string | null>(null);
  const [quickPanel, setQuickPanel] = useState<QuickPanelState | null>(null);
  const [highlightTaskId, setHighlightTaskId] = useState<string | null>(null);

  useEffect(() => {
    onModeChange?.(mode === 'calendar' ? 'grid' : 'day');
    if (mode === 'calendar') {
      onTaskSelect(null);
    }
  }, [mode, onModeChange, onTaskSelect]);

  useEffect(() => {
    let disposed = false;
    apiPreferences.get()
      .then(preferences => {
        if (!disposed) {
          setShowCompleted(preferences.monthShowCompleted);
        }
      })
      .catch(() => {
        // ignore and use default
      });
    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (!highlightTaskId) return;
    const timeout = window.setTimeout(() => setHighlightTaskId(null), 1800);
    return () => window.clearTimeout(timeout);
  }, [highlightTaskId]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const weeks = useMemo(
    () => buildMonthCalendarWeeks(viewDate, tasks, { showCompleted, visibleTaskLimit: 2 }),
    [showCompleted, tasks, viewDate],
  );

  const dayViewTasks = useMemo(() => {
    if (!dayViewDate) return [];
    return getTasksForDate(tasks, format(dayViewDate, 'yyyy-MM-dd'), showCompleted);
  }, [dayViewDate, showCompleted, tasks]);

  const quickPanelTask = tasks.find(task => task.id === quickPanel?.taskId) ?? null;

  const handleShowCompletedChange = async (next: boolean) => {
    const previous = showCompleted;
    setShowCompleted(next);
    try {
      const updated = await apiPreferences.update({ monthShowCompleted: next });
      setShowCompleted(updated.monthShowCompleted);
    } catch {
      setShowCompleted(previous);
      toast.error('显示已完成设置保存失败');
    }
  };

  const handleTaskClick = (task: Task, event: React.MouseEvent) => {
    if (mode !== 'calendar') return;
    setQuickPanel({
      taskId: task.id,
      position: getEventPosition(event, containerRef.current),
    });
  };

  const handleDayViewOpen = (dateKey: string) => {
    monthScrollTopRef.current = scrollRef.current?.scrollTop ?? 0;
    setDayViewDate(parseISO(dateKey));
    setQuickPanel(null);
    setMode('day');
  };

  const handleBackToMonth = () => {
    setMode('calendar');
    setDayViewDate(null);
    setQuickPanel(null);
    window.requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = monthScrollTopRef.current;
      }
    });
  };

  const handleCreateTask = async (payload: {
    title: string;
    listId: string;
    dueDate: string;
    dueTime: string | null;
    priority: Priority;
  }) => {
    const createdId = await addTask(payload);
    setCreateDialogDate(null);
    setHighlightTaskId(createdId);
  };

  const handleTaskDrop = async (taskId: string, dateKey: string) => {
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;
    try {
      await updateTask({ ...task, dueDate: dateKey });
    } catch {
      toast.error('调整日期失败');
    }
  };

  if (mode === 'day' && dayViewDate) {
    return (
      <DayTaskListView
        date={dayViewDate}
        tasks={dayViewTasks}
        selectedTaskId={selectedTaskId}
        onBack={handleBackToMonth}
        onTaskClick={onTaskSelect}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="month-calendar-view"
      className="relative flex min-h-0 flex-1 flex-col bg-[radial-gradient(circle_at_top,#FBFBFC_0%,#F3F4F6_62%,#EEF1F4_100%)]"
      onClick={() => setQuickPanel(null)}
    >
      <div className="relative z-20 px-6 pb-4 pt-8">
        <div className="flex items-center gap-3 rounded-[18px] border border-white/70 bg-white/64 px-4 py-3 shadow-[0_8px_24px_rgba(15,23,42,0.05)] backdrop-blur-xl">
          <button
            onClick={event => {
              event.stopPropagation();
              setViewDate(moveMonth(viewDate, -1));
              setQuickPanel(null);
            }}
            data-testid="month-nav-prev"
            className="rounded-full border border-slate-200/90 bg-white/85 p-2.5 text-slate-500 shadow-sm transition-colors hover:bg-white"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={event => {
              event.stopPropagation();
              setViewDate(startOfMonth(new Date()));
              setQuickPanel(null);
            }}
            data-testid="month-nav-today"
            className="rounded-full border border-slate-200/90 bg-white/85 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:bg-white"
          >
            今天
          </button>
          <button
            onClick={event => {
              event.stopPropagation();
              setViewDate(moveMonth(viewDate, 1));
              setQuickPanel(null);
            }}
            data-testid="month-nav-next"
            className="rounded-full border border-slate-200/90 bg-white/85 p-2.5 text-slate-500 shadow-sm transition-colors hover:bg-white"
          >
            <ChevronRight size={18} />
          </button>

          <div className="flex items-center gap-3 min-w-0">
            <CalendarDays size={18} className="text-slate-400" />
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-slate-800">{getMonthTitle(viewDate)}</h1>
          </div>

          <div className="ml-auto relative" ref={filterRef}>
            <button
              onClick={event => {
                event.stopPropagation();
                setFilterOpen(open => !open);
              }}
              data-testid="month-filter-button"
              className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-4 py-2 text-sm text-slate-600 shadow-sm transition-colors hover:bg-white"
            >
              <Filter size={15} />
              筛选
            </button>

            {filterOpen && (
              <div
                data-testid="month-filter-popover"
                className="absolute right-0 top-full z-40 mt-2 w-52 rounded-[18px] border border-white/70 bg-white/82 p-3 shadow-[0_14px_40px_rgba(15,23,42,0.12)] backdrop-blur-xl"
                onClick={event => event.stopPropagation()}
              >
                <label className="flex items-center justify-between gap-3 text-sm text-slate-600">
                  <span>显示已完成</span>
                  <input
                    data-testid="month-filter-show-completed"
                    type="checkbox"
                    checked={showCompleted}
                    onChange={event => void handleShowCompletedChange(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-300"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 pb-6">
        <div className="overflow-hidden rounded-[20px] border border-slate-200/85 bg-white/78 shadow-[0_12px_34px_rgba(15,23,42,0.05)] backdrop-blur-lg">
          <div className="grid grid-cols-7 border-b border-slate-200/85 bg-slate-100/72">
            {getWeekdayLabels().map((label, index) => (
              <div
                key={label}
                className={`px-3 py-3 text-center text-[11px] font-medium tracking-[0.08em] text-slate-500 ${
                  index < 6 ? 'border-r border-slate-200/80' : ''
                }`}
              >
                {label}
              </div>
            ))}
          </div>

          <div>
          {weeks.map(week => (
            <div key={week.key} className="grid grid-cols-7 border-b border-slate-200/80 last:border-b-0">
              {week.days.map((day, index) => (
                <div
                  key={day.key}
                  data-testid={`month-cell-${day.key}`}
                  className={`min-h-[156px] p-3 transition-colors ${
                    index < 6 ? 'border-r border-slate-200/80' : ''
                  } ${day.isWeekend ? 'bg-slate-100/55' : 'bg-white/94'} ${
                    !day.inCurrentMonth ? 'bg-slate-100/70' : ''
                  }`}
                  onClick={event => {
                    event.stopPropagation();
                    setSelectedDateKey(day.key);
                    setQuickPanel(null);
                  }}
                  onDoubleClick={event => {
                    event.stopPropagation();
                    setSelectedDateKey(day.key);
                    setCreateDialogDate(day.key);
                  }}
                  onDragOver={event => {
                    if (quickPanel) return;
                    event.preventDefault();
                  }}
                  onDrop={event => {
                    if (quickPanel) return;
                    event.preventDefault();
                    const taskId = event.dataTransfer.getData('text/plain');
                    if (taskId) {
                      void handleTaskDrop(taskId, day.key);
                    }
                  }}
                >
                  <div className="mb-3 flex items-start justify-between">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[14px] font-semibold leading-none tracking-[-0.01em] ${
                        day.isToday
                          ? 'bg-slate-200 text-slate-800 ring-1 ring-inset ring-slate-300'
                          : day.inCurrentMonth
                            ? 'text-slate-700'
                            : 'text-slate-400'
                      }`}
                    >
                      {day.dayNumber}
                    </span>
                    {selectedDateKey === day.key ? <span className="sr-only">已选中</span> : null}
                  </div>

                  <div className="space-y-1.5">
                    {day.visibleTasks.map(task => (
                      <button
                        key={task.id}
                        data-testid={`month-task-${task.id}`}
                        draggable={!quickPanel}
                        onDragStart={event => {
                          event.stopPropagation();
                          event.dataTransfer.setData('text/plain', task.id);
                        }}
                        onClick={event => {
                          event.stopPropagation();
                          handleTaskClick(task, event);
                        }}
                        className={`w-full rounded-[12px] border px-2.5 py-2 text-left transition-colors ${
                          highlightTaskId === task.id
                            ? 'border-slate-300 bg-slate-100'
                            : 'border-slate-200/85 bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="flex-shrink-0">
                            {task.priority > 0 ? (
                              <Flag size={12} className={`${PRIORITY_COLORS[task.priority]} fill-current`} />
                            ) : (
                              <span className="block h-2.5 w-2.5 rounded-full bg-slate-200" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              {task.dueTime ? (
                                <span className="flex-shrink-0 text-[11px] font-medium text-slate-400">{task.dueTime}</span>
                              ) : null}
                              <span
                                className={`min-w-0 flex-1 truncate text-xs leading-5 ${
                                  task.completed ? 'text-slate-400 line-through' : 'text-slate-700'
                                }`}
                              >
                                {task.title}
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}

                    {day.hiddenCount > 0 && (
                      <button
                        onClick={event => {
                          event.stopPropagation();
                          handleDayViewOpen(day.key);
                        }}
                        data-testid={`month-more-${day.key}`}
                        className="w-full rounded-[12px] border border-dashed border-slate-200 px-2.5 py-2 text-left text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50/80"
                      >
                        +{day.hiddenCount} more
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
          </div>
        </div>
      </div>

      {createDialogDate && (
        <MonthTaskCreateDialog
          dateKey={createDialogDate}
          lists={lists}
          onClose={() => setCreateDialogDate(null)}
          onSubmit={handleCreateTask}
        />
      )}

      {quickPanel && quickPanelTask && (
        <MonthTaskQuickPanel
          task={quickPanelTask}
          lists={lists}
          position={quickPanel.position}
          onClose={() => setQuickPanel(null)}
          onUpdate={updateTask}
          containerRef={containerRef}
        />
      )}
    </div>
  );
}
