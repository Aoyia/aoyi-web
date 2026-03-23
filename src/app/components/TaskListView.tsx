import React, { useState, useRef, useEffect } from 'react';
import {
  Plus, Sun, CalendarDays, LayoutList, Flag, Calendar,
  Bell, Circle, CheckCircle2, ChevronDown, ChevronRight,
  Repeat2, Tag, X, Clock
} from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { Task, ViewType, Priority } from '../types';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { buildMonthTaskGroups, filterTasksByView } from '../lib/task-view';

interface TaskListViewProps {
  currentView: ViewType;
  selectedTaskId: string | null;
  onTaskSelect: (id: string | null) => void;
}

const PRIORITY_COLORS: Record<Priority, string> = {
  0: 'text-slate-300',
  1: 'text-blue-400',
  2: 'text-amber-400',
  3: 'text-red-500',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  0: '无优先级', 1: '低', 2: '中', 3: '高',
};

function formatDueDate(dueDate: string, dueTime: string | null): { label: string; color: string } {
  try {
    const date = parseISO(dueDate);
    const isOverdue = isPast(new Date(dueDate + 'T23:59:59')) && !isToday(date);

    if (isOverdue) {
      return { label: `逾期 · ${format(date, 'M月d日', { locale: zhCN })}`, color: 'text-red-500' };
    }
    if (isToday(date)) {
      return { label: dueTime ? `今天 ${dueTime}` : '今天', color: 'text-blue-500' };
    }
    if (isTomorrow(date)) {
      return { label: dueTime ? `明天 ${dueTime}` : '明天', color: 'text-amber-500' };
    }
    return {
      label: format(date, 'M月d日', { locale: zhCN }) + (dueTime ? ` ${dueTime}` : ''),
      color: 'text-slate-400',
    };
  } catch {
    return { label: dueDate, color: 'text-slate-400' };
  }
}

const REPEAT_LABELS: Record<string, string> = {
  daily: '每天', weekday: '工作日', weekly: '每周', monthly: '每月', yearly: '每年',
};

interface TaskItemProps {
  task: Task;
  isSelected: boolean;
  onSelect: () => void;
  onToggle: () => void;
}

function TaskItem({ task, isSelected, onSelect, onToggle }: TaskItemProps) {
  const dueInfo = task.dueDate ? formatDueDate(task.dueDate, task.dueTime) : null;
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;

  return (
    <div
      onClick={onSelect}
      data-testid={`task-item-${task.id}`}
      className={`
        group flex items-start gap-3 px-4 py-3.5 rounded-xl cursor-pointer
        transition-all duration-150 border
        ${isSelected
          ? 'bg-indigo-50 border-indigo-200 shadow-sm'
          : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
        }
      `}
    >
      <button
        onClick={e => { e.stopPropagation(); onToggle(); }}
        data-testid={`task-toggle-${task.id}`}
        className={`mt-0.5 flex-shrink-0 transition-colors ${task.completed ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'}`}
      >
        {task.completed
          ? <CheckCircle2 size={18} className="text-indigo-400" />
          : <Circle size={18} />
        }
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          {task.priority > 0 && (
            <Flag size={12} className={`flex-shrink-0 ${PRIORITY_COLORS[task.priority]} fill-current`} />
          )}
          <span className={`text-sm leading-relaxed truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
            {task.title}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-1 flex-wrap">
          {dueInfo && (
            <span className={`text-xs flex items-center gap-1 ${dueInfo.color}`}>
              <Calendar size={11} />
              {dueInfo.label}
            </span>
          )}
          {task.reminders.length > 0 && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Bell size={11} />
              {task.reminders.length}个提醒
            </span>
          )}
          {task.repeat !== 'none' && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Repeat2 size={11} />
              {REPEAT_LABELS[task.repeat]}
            </span>
          )}
          {task.subtasks.length > 0 && (
            <span className={`text-xs ${completedSubtasks === task.subtasks.length ? 'text-emerald-500' : 'text-slate-400'}`}>
              {completedSubtasks}/{task.subtasks.length} 子任务
            </span>
          )}
          {task.tags.map(tag => (
            <span key={tag} className="text-xs text-indigo-400 bg-indigo-50 px-1.5 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AddTaskFormProps {
  defaultListId?: string;
  defaultDueDate?: string;
  onAdd: (title: string, priority: Priority, listId: string, dueDate: string | null, dueTime: string | null) => void;
  onCancel: () => void;
  lists: Array<{ id: string; name: string; color: string }>;
}

function AddTaskForm({ defaultListId = '', defaultDueDate, onAdd, onCancel, lists }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>(0);
  const [listId, setListId] = useState(defaultListId);
  const [dueDate, setDueDate] = useState(defaultDueDate ?? '');
  const [dueTime, setDueTime] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd(title.trim(), priority, listId, dueDate || null, dueTime || null);
    setTitle('');
  };

  const priorityOptions: { value: Priority; label: string; color: string }[] = [
    { value: 0, label: '无', color: 'text-slate-400' },
    { value: 1, label: '低', color: 'text-blue-400' },
    { value: 2, label: '中', color: 'text-amber-400' },
    { value: 3, label: '高', color: 'text-red-500' },
  ];

  return (
    <div data-testid="add-task-form" className="bg-white rounded-xl border border-indigo-200 shadow-md p-4 space-y-3">
      <input
        ref={inputRef}
        type="text"
        data-testid="add-task-title-input"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') handleSubmit();
          if (e.key === 'Escape') onCancel();
        }}
        placeholder="添加任务，按 Enter 确认"
        className="w-full text-sm text-slate-700 placeholder-slate-400 outline-none"
      />

      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1 bg-slate-50 rounded-lg p-0.5">
          {priorityOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setPriority(opt.value)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all
                ${priority === opt.value ? 'bg-white shadow-sm' : 'hover:bg-white/60'}`}
            >
              <Flag size={11} className={opt.value > 0 ? `${opt.color} fill-current` : 'text-slate-300'} />
              <span className={priority === opt.value ? opt.color : 'text-slate-400'}>{opt.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5">
          <Calendar size={13} className="text-slate-400" />
          <input
            type="date"
            data-testid="add-task-date-input"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="text-xs text-slate-500 bg-transparent outline-none w-24 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5">
          <Clock size={13} className="text-slate-400" />
          <input
            type="time"
            data-testid="add-task-time-input"
            value={dueTime}
            onChange={e => setDueTime(e.target.value)}
            className="text-xs text-slate-500 bg-transparent outline-none cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5">
          <select
            data-testid="add-task-list-select"
            value={listId}
            onChange={e => setListId(e.target.value)}
            className="text-xs text-slate-500 bg-transparent outline-none cursor-pointer"
          >
            {lists.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <button
          onClick={onCancel}
          data-testid="add-task-cancel"
          className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          取消
        </button>
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          data-testid="add-task-submit"
          className="px-4 py-1.5 text-xs text-white bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          添加
        </button>
      </div>
    </div>
  );
}

interface TaskGroupProps {
  title: string;
  tasks: Task[];
  selectedTaskId: string | null;
  defaultOpen?: boolean;
  onTaskSelect: (id: string) => void;
  onToggle: (id: string) => void;
  titleColor?: string;
}

function TaskGroup({ title, tasks, selectedTaskId, defaultOpen = true, onTaskSelect, onToggle, titleColor = 'text-slate-500' }: TaskGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  if (tasks.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <button
        onClick={() => setOpen(!open)}
        data-testid={`task-group-${title}`}
        className="flex items-center gap-2 px-1 py-1 w-full"
      >
        {open ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
        <span className={`text-xs font-medium uppercase tracking-wider ${titleColor}`}>{title}</span>
        <span className="text-xs text-slate-400 ml-1">{tasks.length}</span>
      </button>
      {open && (
        <div className="space-y-1">
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              isSelected={selectedTaskId === task.id}
              onSelect={() => onTaskSelect(task.id)}
              onToggle={() => onToggle(task.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TaskListView({ currentView, selectedTaskId, onTaskSelect }: TaskListViewProps) {
  const { tasks, lists, addTask, toggleTask } = useTaskContext();
  const [showAddForm, setShowAddForm] = useState(false);

  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');

  const getViewTitle = () => {
    if (currentView === 'today') return '今天';
    if (currentView === 'upcoming') return '最近 7 天';
    if (currentView === 'month') return '本月';
    if (currentView === 'all') return '所有任务';
    return lists.find(l => l.id === currentView)?.name ?? '清单';
  };

  const getViewIcon = () => {
    if (currentView === 'today') return <Sun size={22} className="text-amber-400" />;
    if (currentView === 'upcoming') return <CalendarDays size={22} className="text-blue-400" />;
    if (currentView === 'month') return <CalendarDays size={22} className="text-violet-400" />;
    if (currentView === 'all') return <LayoutList size={22} className="text-indigo-400" />;
    const list = lists.find(l => l.id === currentView);
    if (list) return <div className="w-5 h-5 rounded-full" style={{ backgroundColor: list.color }} />;
    return null;
  };

  const getSubtitle = () => {
    if (currentView === 'today') {
      return format(now, 'M月d日 · EEEE', { locale: zhCN });
    }
    if (currentView === 'month') {
      return format(now, 'yyyy年M月', { locale: zhCN });
    }
    return '';
  };

  const filteredTasks = filterTasksByView(tasks, currentView, now);
  const monthTaskGroups = currentView === 'month' ? buildMonthTaskGroups(filteredTasks, now) : [];

  const overdueTasks = filteredTasks.filter(t =>
    !t.completed && t.dueDate && isPast(parseISO(t.dueDate + 'T23:59:59')) && t.dueDate !== todayStr
  ).sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));

  const activeTasks = filteredTasks.filter(t =>
    !t.completed && !(t.dueDate && isPast(parseISO(t.dueDate + 'T23:59:59')) && t.dueDate !== todayStr)
  ).sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return (a.dueDate ?? 'zzzz').localeCompare(b.dueDate ?? 'zzzz');
  });

  const completedTasks = filteredTasks.filter(t => t.completed)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

  const handleAddTask = async (title: string, priority: Priority, listId: string, dueDate: string | null, dueTime: string | null) => {
    const id = await addTask({
      title,
      priority,
      listId,
      dueDate,
      dueTime,
    });
    setShowAddForm(false);
    onTaskSelect(id);
  };

  const getDefaultListId = () => {
    if (['today', 'upcoming', 'month', 'all'].includes(currentView)) return lists[0]?.id ?? '';
    return currentView;
  };

  const getDefaultDueDate = () => {
    if (currentView === 'today') return todayStr;
    return undefined;
  };

  const totalActive = activeTasks.length + overdueTasks.length;

  return (
    <div data-testid="task-list-view" className="flex-1 flex flex-col min-h-0 bg-[#F0F2F8]">
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center gap-3">
          {getViewIcon()}
          <div>
            <h1 className="text-xl font-semibold text-slate-800">{getViewTitle()}</h1>
            {getSubtitle() && (
              <p className="text-sm text-slate-400 mt-0.5">{getSubtitle()}</p>
            )}
          </div>
          <div className="ml-auto">
            <span className="text-sm text-slate-400">{totalActive} 个待办</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
        {showAddForm ? (
          <AddTaskForm
            defaultListId={getDefaultListId()}
            defaultDueDate={getDefaultDueDate()}
            lists={lists}
            onAdd={handleAddTask}
            onCancel={() => setShowAddForm(false)}
          />
        ) : (
          <button
            onClick={() => setShowAddForm(true)}
            data-testid="open-add-task"
            className="w-full flex items-center gap-3 px-4 py-3 bg-white rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:text-indigo-500 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all text-sm"
          >
            <Plus size={18} />
            添加任务
          </button>
        )}

        {currentView === 'month' ? (
          monthTaskGroups.map(group => (
            <TaskGroup
              key={group.key}
              title={group.title}
              tasks={group.tasks}
              selectedTaskId={selectedTaskId}
              onTaskSelect={onTaskSelect}
              onToggle={toggleTask}
              titleColor={group.isToday ? 'text-violet-500' : 'text-slate-500'}
            />
          ))
        ) : (
          <>
            {overdueTasks.length > 0 && (
              <TaskGroup
                title="逾期"
                tasks={overdueTasks}
                selectedTaskId={selectedTaskId}
                onTaskSelect={onTaskSelect}
                onToggle={toggleTask}
                titleColor="text-red-500"
              />
            )}

            {activeTasks.length > 0 && (
              <TaskGroup
                title={currentView === 'today' ? '今天' : currentView === 'upcoming' ? '即将到来' : '待办'}
                tasks={activeTasks}
                selectedTaskId={selectedTaskId}
                onTaskSelect={onTaskSelect}
                onToggle={toggleTask}
              />
            )}

            {completedTasks.length > 0 && (
              <TaskGroup
                title="已完成"
                tasks={completedTasks}
                selectedTaskId={selectedTaskId}
                defaultOpen={false}
                onTaskSelect={onTaskSelect}
                onToggle={toggleTask}
                titleColor="text-emerald-500"
              />
            )}
          </>
        )}

        {filteredTasks.length === 0 && !showAddForm && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
              <CheckCircle2 size={32} className="text-indigo-300" />
            </div>
            <p className="text-slate-500 font-medium">{currentView === 'month' ? '本月暂无任务' : '暂无任务'}</p>
            <p className="text-slate-400 text-sm mt-1">
              {currentView === 'month' ? '为本月添加一个有截止日期的任务' : '点击上方按钮添加新任务'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
