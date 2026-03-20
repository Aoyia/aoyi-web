const TOKEN_KEY = 'aoyi_token';
const USER_KEY = 'aoyi_user';

const isElectron = typeof window !== 'undefined' && !!(window as any).electronAPI?.auth;

export interface AuthUser {
  userId: string;
  email: string;
  access_token: string;
}

export const auth = {
  async save(user: AuthUser) {
    if (isElectron) {
      await (window as any).electronAPI.auth.set(user.access_token, { userId: user.userId, email: user.email });
    } else {
      localStorage.setItem(TOKEN_KEY, user.access_token);
      localStorage.setItem(USER_KEY, JSON.stringify({ userId: user.userId, email: user.email }));
    }
  },
  async token(): Promise<string | null> {
    if (isElectron) return (window as any).electronAPI.auth.getToken();
    return localStorage.getItem(TOKEN_KEY);
  },
  async user(): Promise<{ userId: string; email: string } | null> {
    if (isElectron) return (window as any).electronAPI.auth.getUser();
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  async clear() {
    if (isElectron) {
      await (window as any).electronAPI.auth.clear();
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },
  async isLoggedIn(): Promise<boolean> {
    return !!(await this.token());
  },
};
