import React, { useState } from 'react';
import { auth } from '../lib/auth';
import { apiAuth } from '../lib/api';

interface Props {
  onSuccess: () => void;
}

export function AuthGate({ onSuccess }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = mode === 'login'
        ? await apiAuth.login(email, password)
        : await apiAuth.register(email, password);
      await auth.save(res);
      onSuccess();
    } catch (err: any) {
      setError(err.message ?? '请求失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-[#F0F2F8]">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-xl font-semibold text-slate-800 mb-6 text-center">
          {mode === 'login' ? '登录' : '注册'}
        </h1>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="邮箱"
            data-testid="auth-email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <input
            type="password"
            placeholder="密码（至少 6 位）"
            data-testid="auth-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
          />

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            data-testid="auth-submit"
            className="bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-50"
          >
            {loading ? '请稍候…' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-4">
          {mode === 'login' ? '还没有账号？' : '已有账号？'}
          <button
            type="button"
            data-testid="auth-switch-mode"
            className="text-indigo-500 ml-1 hover:underline"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
          >
            {mode === 'login' ? '注册' : '登录'}
          </button>
        </p>
      </div>
    </div>
  );
}
