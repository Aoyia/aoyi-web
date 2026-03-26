import { useState } from 'react';
import {
  Sun, CalendarDays, Calendar, LayoutList, Plus, Check,
  ChevronDown, ChevronRight, Sparkles,
} from 'lucide-react';
import { useTaskContext } from '../context/TaskContext';
import { ViewType } from '../types';
import { format } from 'date-fns';
import { isTaskInUpcomingView } from '../lib/task-view';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const LIST_COLORS = [
  '#6366F1', '#3B82F6', '#10B981', '#F59E0B',
  '#EF4444', '#EC4899', '#8B5CF6', '#06B6D4',
];

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const { tasks, lists, addList } = useTaskContext();
  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(LIST_COLORS[0]);
  const [listsExpanded, setListsExpanded] = useState(true);

  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');

  const getTodayCount = () =>
    tasks.filter(t => t.dueDate === todayStr && !t.completed).length;

  const getUpcomingCount = () => {
    return tasks.filter(t => !t.completed && isTaskInUpcomingView(t, now)).length;
  };

  const getAllCount = () => tasks.filter(t => !t.completed).length;

  const getListCount = (listId: string) =>
    tasks.filter(t => t.listId === listId && !t.completed).length;

  const handleAddList = () => {
    if (!newListName.trim()) return;
    addList(newListName.trim(), newListColor);
    setNewListName('');
    setNewListColor(LIST_COLORS[0]);
    setShowAddList(false);
  };

  const navItems = [
    { id: 'ai', label: '艾米助手', icon: Sparkles, count: null, isAi: true },
    { id: 'today', label: '今天', icon: Sun, count: getTodayCount() },
    { id: 'upcoming', label: '最近 7 天', icon: CalendarDays, count: getUpcomingCount() },
    { id: 'month', label: '本月', icon: Calendar, count: null },
    { id: 'all', label: '所有任务', icon: LayoutList, count: getAllCount() },
  ];

  return (
    <aside className="h-full flex flex-col bg-white border-r border-slate-200 text-slate-800 overflow-hidden">
        <div className="flex items-center gap-2.5 px-5 pt-6 pb-5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg">
            <Check size={16} strokeWidth={3} className="text-white" />
          </div>
          <span className="font-semibold tracking-wide text-slate-800">任务清单</span>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            const isAi = (item as any).isAi;
            return (
              <button
                key={item.id}
                onClick={() => { onViewChange(item.id); }}
                data-testid={`sidebar-nav-${item.id}`}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all
                  ${isActive
                    ? isAi ? 'bg-violet-50 text-violet-700' : 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }
                `}
              >
                <Icon
                  size={17}
                  className={isActive ? (
                    isAi ? 'text-violet-500' :
                    item.id === 'today' ? 'text-amber-500' :
                    item.id === 'upcoming' ? 'text-blue-500' :
                    item.id === 'month' ? 'text-violet-500' : 'text-indigo-500'
                  ) : isAi ? 'text-violet-400' : 'text-current'}
                />
                <span className="flex-1 text-left">{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center
                    ${isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500'}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
          <div className="border-t border-slate-200 my-1" />

          <div className="border-t border-slate-200 mb-3" />

          <button
            onClick={() => setListsExpanded(!listsExpanded)}
            className="w-full flex items-center gap-1.5 px-3 py-2 text-xs text-slate-500 hover:text-slate-600 transition-colors"
          >
            {listsExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            我的清单
          </button>

          {listsExpanded && (
            <div className="space-y-0.5">
              {lists.map(list => {
                const isActive = currentView === list.id;
                const count = getListCount(list.id);
                return (
                  <button
                    key={list.id}
                    onClick={() => { onViewChange(list.id); }}
                    data-testid={`sidebar-list-${list.id}`}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all
                      ${isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                      }
                    `}
                  >
                    <div
                      className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: list.color + '33' }}
                    >
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: list.color }} />
                    </div>
                    <span className="flex-1 text-left truncate">{list.name}</span>
                    {count > 0 && (
                      <span className="text-xs text-slate-500 tabular-nums">{count}</span>
                    )}
                  </button>
                );
              })}

              {showAddList ? (
                <div className="px-2 pt-1 pb-2 space-y-2">
                  <input
                    autoFocus
                    type="text"
                    data-testid="sidebar-list-name-input"
                    value={newListName}
                    onChange={e => setNewListName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddList();
                      if (e.key === 'Escape') setShowAddList(false);
                    }}
                    placeholder="清单名称"
                    className="w-full bg-slate-100 text-slate-800 placeholder-slate-500 text-sm px-3 py-1.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-400 border border-slate-200"
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {LIST_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewListColor(color)}
                        className={`w-5 h-5 rounded-full transition-transform hover:scale-110 ${newListColor === color ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-white' : ''}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddList}
                      data-testid="sidebar-create-list"
                      className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white text-xs py-1.5 rounded-lg transition-colors"
                    >
                      创建
                    </button>
                    <button
                      onClick={() => setShowAddList(false)}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs py-1.5 rounded-lg transition-colors"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddList(true)}
                  data-testid="sidebar-open-add-list"
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:text-slate-600 hover:bg-slate-50 transition-all"
                >
                  <Plus size={16} />
                  添加清单
                </button>
              )}
            </div>
          )}
        </div>

        <div className="px-4 py-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm font-medium text-white">
              我
            </div>
            <div>
              <div className="text-sm text-slate-600">个人账户</div>
              <div className="text-xs text-slate-500">{tasks.filter(t => !t.completed).length} 个待办</div>
            </div>
          </div>
        </div>
    </aside>
  );
}
