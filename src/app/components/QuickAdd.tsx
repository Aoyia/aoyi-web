import React, { useState, useEffect, useRef } from 'react';
import { useTaskContext } from '../context/TaskContext';

export function QuickAdd() {
  const { lists, addTask } = useTaskContext();
  const [title, setTitle] = useState('');
  const [listId, setListId] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Set default list once lists load
  useEffect(() => {
    if (lists.length > 0 && !listId) setListId(lists[0].id);
  }, [lists]);

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = async () => {
    const t = title.trim();
    if (!t || !listId) return;
    await addTask({ title: t, listId });
    setTitle('');
    // Close the window via Electron IPC if available
    const api = (window as any).electronAPI;
    if (api) api.system?.hideQuickAdd?.();
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submit();
    if (e.key === 'Escape') {
      const api = (window as any).electronAPI;
      if (api) api.system?.hideQuickAdd?.();
    }
  };

  return (
    <div className="flex items-center gap-2 h-screen px-3 bg-white/80 backdrop-blur-md">
      <input
        ref={inputRef}
        data-testid="quick-add-input"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={handleKey}
        placeholder="添加任务…"
        className="flex-1 text-sm outline-none bg-transparent placeholder-slate-400"
      />
      {lists.length > 0 && (
        <select
          data-testid="quick-add-list-select"
          value={listId}
          onChange={e => setListId(e.target.value)}
          className="text-xs text-slate-500 bg-transparent outline-none border border-slate-200 rounded px-1 py-0.5"
        >
          {lists.map(l => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      )}
      <button
        onClick={submit}
        disabled={!title.trim()}
        data-testid="quick-add-submit"
        className="text-xs bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white px-2 py-1 rounded"
      >
        添加
      </button>
    </div>
  );
}
