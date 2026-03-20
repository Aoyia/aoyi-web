import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  X, Trash2, Flag, Calendar, Clock, Bell, Repeat2, Tag,
  Plus, Circle, CheckCircle2,
  AlignLeft, List, AlertCircle
} from 'lucide-react';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import { useTaskContext } from '../context/TaskContext';
import { Task, Priority, RepeatType, Reminder } from '../types';
import { format, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { toast } from 'sonner';

interface TaskDetailPanelProps {
  taskId: string;
  onClose: () => void;
}

type VditorInstance = {
  destroy: () => void;
  setValue: (value: string, clearStack?: boolean) => void;
  vditor?: {
    element?: HTMLElement;
  };
};

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string; bg: string }[] = [
  { value: 3, label: '高优先级', color: 'text-red-500', bg: 'bg-red-50 border-red-200' },
  { value: 2, label: '中优先级', color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200' },
  { value: 1, label: '低优先级', color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200' },
  { value: 0, label: '无优先级', color: 'text-slate-400', bg: 'bg-slate-50 border-slate-200' },
];

const REPEAT_OPTIONS: { value: RepeatType; label: string }[] = [
  { value: 'none', label: '不重复' },
  { value: 'daily', label: '每天' },
  { value: 'weekday', label: '工作日（周一至周五）' },
  { value: 'weekly', label: '每周' },
  { value: 'monthly', label: '每月' },
  { value: 'yearly', label: '每年' },
  { value: 'lunar', label: '农历重复' },
  { value: 'spaced', label: '记忆曲线重复' },
];

const REMINDER_PRESETS = [
  { label: '准时', offsetMinutes: 0 },
  { label: '5 分钟前', offsetMinutes: 5 },
  { label: '15 分钟前', offsetMinutes: 15 },
  { label: '30 分钟前', offsetMinutes: 30 },
  { label: '1 小时前', offsetMinutes: 60 },
  { label: '2 小时前', offsetMinutes: 120 },
  { label: '1 天前', offsetMinutes: 1440 },
  { label: '2 天前', offsetMinutes: 2880 },
];

function getReminderLabel(reminder: Reminder): string {
  if (reminder.type === 'exact' && reminder.exactTime) {
    try {
      return format(parseISO(reminder.exactTime), 'M月d日 HH:mm', { locale: zhCN });
    } catch {
      return '自定义时间';
    }
  }
  const preset = REMINDER_PRESETS.find(p => p.offsetMinutes === reminder.offsetMinutes);
  return preset?.label ?? `${reminder.offsetMinutes} 分钟前`;
}

interface ReminderSectionProps {
  reminders: Reminder[];
  hasDueDate: boolean;
  onChange: (reminders: Reminder[]) => void;
}

function ReminderSection({ reminders, hasDueDate, onChange }: ReminderSectionProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTime, setCustomTime] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
        setShowCustomInput(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const addRelativeReminder = (offsetMinutes: number) => {
    const alreadyExists = reminders.some(r => r.type === 'relative' && r.offsetMinutes === offsetMinutes);
    if (alreadyExists) {
      toast.info('该提醒已存在');
      setShowDropdown(false);
      return;
    }
    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      type: 'relative',
      offsetMinutes,
    };
    onChange([...reminders, newReminder]);
    setShowDropdown(false);
  };

  const addExactReminder = () => {
    if (!customTime) return;
    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      type: 'exact',
      exactTime: new Date(customTime).toISOString(),
    };
    onChange([...reminders, newReminder]);
    setShowDropdown(false);
    setShowCustomInput(false);
    setCustomTime('');
  };

  const removeReminder = (id: string) => {
    onChange(reminders.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-2">
      {reminders.map(reminder => (
        <div
          key={reminder.id}
          className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2"
        >
          <Bell size={13} className="text-indigo-400 flex-shrink-0" />
          <span className="text-sm text-indigo-700 flex-1">{getReminderLabel(reminder)}</span>
          <button
            onClick={() => removeReminder(reminder.id)}
            className="text-indigo-300 hover:text-indigo-500 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-indigo-500 transition-colors py-1"
        >
          <Plus size={14} />
          添加提醒
        </button>

        {showDropdown && (
          <div className="absolute left-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden">
            {!showCustomInput ? (
              <>
                {!hasDueDate && (
                  <div className="px-3 py-2 bg-amber-50 border-b border-amber-100 flex items-center gap-1.5">
                    <AlertCircle size={12} className="text-amber-500" />
                    <span className="text-xs text-amber-600">请先设置截止日期</span>
                  </div>
                )}
                {REMINDER_PRESETS.map(preset => (
                  <button
                    key={preset.offsetMinutes}
                    onClick={() => addRelativeReminder(preset.offsetMinutes)}
                    disabled={!hasDueDate && preset.offsetMinutes > 0}
                    className={`
                      w-full text-left px-4 py-2.5 text-sm transition-colors
                      ${hasDueDate || preset.offsetMinutes === 0
                        ? 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                        : 'text-slate-300 cursor-not-allowed'
                      }
                    `}
                  >
                    {preset.label}
                  </button>
                ))}
                <div className="border-t border-slate-100">
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  >
                    自定义时间...
                  </button>
                </div>
              </>
            ) : (
              <div className="p-3 space-y-2">
                <p className="text-xs text-slate-500 font-medium">选择提醒时间</p>
                <input
                  autoFocus
                  type="datetime-local"
                  value={customTime}
                  onChange={e => setCustomTime(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-300"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addExactReminder}
                    disabled={!customTime}
                    className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white text-xs py-1.5 rounded-lg transition-colors"
                  >
                    确认
                  </button>
                  <button
                    onClick={() => setShowCustomInput(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs py-1.5 rounded-lg transition-colors"
                  >
                    返回
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface SubtaskItemProps {
  subtask: { id: string; title: string; completed: boolean };
  onChange: (updates: Partial<{ title: string; completed: boolean }>) => void;
  onDelete: () => void;
}

function SubtaskItem({ subtask, onChange, onDelete }: SubtaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(subtask.title);

  return (
    <div className="flex items-center gap-2 group py-1">
      <button
        onClick={() => onChange({ completed: !subtask.completed })}
        className={`flex-shrink-0 transition-colors ${subtask.completed ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'}`}
      >
        {subtask.completed ? <CheckCircle2 size={15} /> : <Circle size={15} />}
      </button>
      {editing ? (
        <input
          autoFocus
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={() => { onChange({ title }); setEditing(false); }}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') { onChange({ title }); setEditing(false); } }}
          className="flex-1 text-sm outline-none border-b border-indigo-300 py-0.5"
        />
      ) : (
        <span
          onClick={() => setEditing(true)}
          className={`flex-1 text-sm cursor-text ${subtask.completed ? 'line-through text-slate-400' : 'text-slate-600'}`}
        >
          {subtask.title}
        </span>
      )}
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-all"
      >
        <X size={13} />
      </button>
    </div>
  );
}

export function TaskDetailPanel({ taskId, onClose }: TaskDetailPanelProps) {
  const { tasks, lists, updateTask, deleteTask } = useTaskContext();
  const task = tasks.find(t => t.id === taskId);

  const [localTask, setLocalTask] = useState<Task | null>(() => (task ? { ...task } : null));
  const [newSubtask, setNewSubtask] = useState('');
  const [newTag, setNewTag] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const vditorRef = useRef<VditorInstance | null>(null);
  const vditorContainerRef = useRef<HTMLDivElement>(null);
  const vditorTaskIdRef = useRef<string | null>(null);

  const destroyVditor = (instance: VditorInstance | null) => {
    if (!instance?.vditor?.element) return;
    try {
      instance.destroy();
    } catch {
      // Vditor 在开发模式下可能被 React 重复清理，忽略这类销毁异常。
    }
  };

  useLayoutEffect(() => {
    setLocalTask(task ? { ...task } : null);
  }, [task]);

  // 备注区始终为 Vditor 编辑态；初始化一次，切任务时仅更新内容，减少闪烁。
  useEffect(() => {
    if (!localTask) return;
    const el = vditorContainerRef.current;
    if (!el || vditorRef.current) return;
    const initialValue = localTask.description ?? '';
    const vd = new Vditor(el, {
      mode: 'ir',
      value: initialValue,
      height: 180,
      placeholder: '备注（支持 Markdown，即时渲染）',
      cache: { enable: false },
      toolbar: [],
      toolbarConfig: { hide: true, pin: false },
      counter: { enable: false },
      outline: { enable: false, position: 'left' },
      typewriterMode: false,
      preview: { mode: 'editor', actions: [] },
      input: (value: string) => {
        if (saveTimeout.current) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(() => handleChange({ description: value }), 500);
      },
      blur: (value: string) => {
        handleChange({ description: value });
      },
    });
    const instance = vd as unknown as VditorInstance;
    vditorRef.current = instance;
    vditorTaskIdRef.current = localTask.id;
  }, [localTask?.id]);

  useEffect(() => {
    return () => {
      const instance = vditorRef.current;
      vditorRef.current = null;
      vditorTaskIdRef.current = null;
      destroyVditor(instance);
    };
  }, []);

  useEffect(() => {
    if (!task || !vditorRef.current) return;
    if (vditorTaskIdRef.current === task.id) return;
    vditorTaskIdRef.current = task.id;
    vditorRef.current.setValue(task.description ?? '', true);
  }, [taskId, task?.id, task?.description]);

  const handleChange = (updates: Partial<Task>) => {
    setLocalTask(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveTimeout.current = setTimeout(() => updateTask(next), 500);
      return next;
    });
  };

  const handleDelete = () => {
    if (!localTask) return;
    deleteTask(localTask.id);
    toast.success('任务已删除');
    onClose();
  };

  const addSubtask = () => {
    if (!newSubtask.trim() || !localTask) return;
    const subtask = { id: crypto.randomUUID(), title: newSubtask.trim(), completed: false };
    handleChange({ subtasks: [...localTask.subtasks, subtask] });
    setNewSubtask('');
  };

  const updateSubtask = (id: string, updates: Partial<{ title: string; completed: boolean }>) => {
    if (!localTask) return;
    handleChange({
      subtasks: localTask.subtasks.map(s => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const removeSubtask = (id: string) => {
    if (!localTask) return;
    handleChange({ subtasks: localTask.subtasks.filter(s => s.id !== id) });
  };

  const addTag = () => {
    if (!newTag.trim() || !localTask) return;
    if (localTask.tags.includes(newTag.trim())) return;
    handleChange({ tags: [...localTask.tags, newTag.trim()] });
    setNewTag('');
    setShowTagInput(false);
  };

  if (!localTask) return null;

  const currentList = lists.find(l => l.id === localTask.listId);
  const completedSubtasks = localTask.subtasks.filter(s => s.completed).length;
  const priorityInfo = PRIORITY_OPTIONS.find(p => p.value === localTask.priority) ?? PRIORITY_OPTIONS[3];
  const repeatInfo = REPEAT_OPTIONS.find(r => r.value === localTask.repeat) ?? REPEAT_OPTIONS[0];

  return (
    <div data-testid="task-detail-panel" className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          {currentList && (
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentList.color }}
            />
          )}
          <span className="text-sm text-slate-500">{currentList?.name ?? '收件箱'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDelete}
            data-testid="task-detail-delete"
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="删除任务"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={onClose}
            data-testid="task-detail-close"
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-5 pt-5 pb-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => handleChange({ completed: !localTask.completed, completedAt: !localTask.completed ? new Date().toISOString() : null })}
              data-testid="task-detail-toggle-complete"
              className={`mt-1 flex-shrink-0 transition-colors ${localTask.completed ? 'text-indigo-400' : 'text-slate-300 hover:text-indigo-400'}`}
            >
              {localTask.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </button>
            <textarea
              ref={titleRef}
              data-testid="task-detail-title"
              value={localTask.title}
              onChange={e => handleChange({ title: e.target.value })}
              placeholder="任务标题"
              rows={2}
              className={`
                flex-1 text-lg font-medium resize-none outline-none bg-transparent
                placeholder-slate-300 leading-snug
                ${localTask.completed ? 'line-through text-slate-400' : 'text-slate-800'}
              `}
              style={{ minHeight: '60px' }}
            />
          </div>

          {localTask.subtasks.length > 0 && (
            <div className="ml-9 mt-1">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-400 rounded-full transition-all"
                    style={{ width: `${(completedSubtasks / localTask.subtasks.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400">{completedSubtasks}/{localTask.subtasks.length}</span>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 pb-4">
          <div className="ml-8 space-y-0.5">
            {localTask.subtasks.map(sub => (
              <SubtaskItem
                key={sub.id}
                subtask={sub}
                onChange={updates => updateSubtask(sub.id, updates)}
                onDelete={() => removeSubtask(sub.id)}
              />
            ))}
            <div className="flex items-center gap-2 pt-1">
              <Plus size={14} className="text-slate-300 flex-shrink-0" />
              <input
                data-testid="task-detail-new-subtask"
                value={newSubtask}
                onChange={e => setNewSubtask(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addSubtask(); }}
                placeholder="添加子任务"
                className="flex-1 text-sm text-slate-600 placeholder-slate-300 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 mx-5" />

        <div className="px-5 py-4 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <AlignLeft size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500">备注</span>
          </div>
          <div className="flex-1 min-w-0 min-h-[180px]">
            <div ref={vditorContainerRef} id="vditor-task-remark" className="vditor-task-remark" />
          </div>
        </div>

        <div className="border-t border-slate-100 mx-5" />

        <div className="px-5 py-4 space-y-4">
          <div className="flex items-center gap-3">
            <List size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500 w-16 flex-shrink-0">清单</span>
            <select
              data-testid="task-detail-list-select"
              value={localTask.listId}
              onChange={e => handleChange({ listId: e.target.value })}
              className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer"
            >
              {lists.map(l => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <Flag size={16} className={`flex-shrink-0 ${priorityInfo.color} ${localTask.priority > 0 ? 'fill-current' : ''}`} />
            <span className="text-sm text-slate-500 w-16 flex-shrink-0">优先级</span>
            <div className="flex gap-1.5 flex-1">
              {PRIORITY_OPTIONS.slice().reverse().map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleChange({ priority: opt.value })}
                  data-testid={`task-detail-priority-${opt.value}`}
                  className={`
                    flex-1 text-xs py-1.5 rounded-lg border transition-all
                    ${localTask.priority === opt.value
                      ? `${opt.bg} ${opt.color} font-medium`
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300'
                    }
                  `}
                >
                  {opt.label.replace('优先级', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500 w-16 flex-shrink-0">截止日期</span>
            <div className="flex items-center gap-2 flex-1">
              <input
                type="date"
                data-testid="task-detail-due-date"
                value={localTask.dueDate ?? ''}
                onChange={e => handleChange({ dueDate: e.target.value || null })}
                className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer"
              />
              {localTask.dueDate && (
                <button
                  onClick={() => handleChange({ dueDate: null, dueTime: null })}
                  className="text-slate-300 hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500 w-16 flex-shrink-0">时间</span>
            <div className="flex items-center gap-2 flex-1">
              <input
                type="time"
                data-testid="task-detail-due-time"
                value={localTask.dueTime ?? ''}
                onChange={e => handleChange({ dueTime: e.target.value || null })}
                disabled={!localTask.dueDate}
                className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              />
              {localTask.dueTime && (
                <button
                  onClick={() => handleChange({ dueTime: null })}
                  className="text-slate-300 hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 mx-5" />

        <div className="px-5 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Bell size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500">提醒设置</span>
          </div>
          <div className="ml-7">
            <ReminderSection
              reminders={localTask.reminders}
              hasDueDate={!!localTask.dueDate}
              onChange={reminders => handleChange({ reminders })}
            />
          </div>
        </div>

        <div className="border-t border-slate-100 mx-5" />

        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <Repeat2 size={16} className="text-slate-400 flex-shrink-0" />
            <span className="text-sm text-slate-500 w-16 flex-shrink-0">重复</span>
            <select
              value={localTask.repeat}
              onChange={e => handleChange({ repeat: e.target.value as RepeatType })}
              className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer"
            >
              {REPEAT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {localTask.repeat !== 'none' && (
            <div className="ml-7 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                <Repeat2 size={12} />
                <span>此任务将 {repeatInfo.label.replace('（周一至周五）', '')} 重复</span>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 mx-5" />

        <div className="px-5 py-4">
          <div className="flex items-start gap-3">
            <Tag size={16} className="text-slate-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center flex-wrap gap-1.5">
                {localTask.tags.map(tag => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full"
                  >
                    #{tag}
                    <button
                      onClick={() => handleChange({ tags: localTask.tags.filter(t => t !== tag) })}
                      className="text-indigo-300 hover:text-indigo-500 transition-colors"
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
                {showTagInput ? (
                  <input
                    autoFocus
                    data-testid="task-detail-new-tag"
                    value={newTag}
                    onChange={e => setNewTag(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') addTag();
                      if (e.key === 'Escape') setShowTagInput(false);
                    }}
                    onBlur={() => { if (!newTag) setShowTagInput(false); }}
                    placeholder="输入标签"
                    className="text-xs text-slate-600 placeholder-slate-300 bg-slate-50 border border-slate-200 rounded-full px-2.5 py-0.5 outline-none w-20 focus:border-indigo-300"
                  />
                ) : (
                  <button
                    onClick={() => setShowTagInput(true)}
                    data-testid="task-detail-add-tag"
                    className="text-xs text-slate-400 hover:text-indigo-500 flex items-center gap-1 transition-colors"
                  >
                    <Plus size={12} />
                    添加标签
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-300 ml-7">
            创建于 {format(parseISO(localTask.createdAt), 'M月d日 HH:mm', { locale: zhCN })}
          </p>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50">
        <p data-testid="task-detail-autosave-status" className="text-xs text-slate-400 text-center">修改自动保存</p>
      </div>
    </div>
  );
}
