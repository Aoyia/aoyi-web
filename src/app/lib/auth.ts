const TOKEN_KEY = 'aoyi_token';
const USER_KEY = 'aoyi_user';

export interface AuthUser {
  userId: string;
  email: string;
  access_token: string;
}

export const auth = {
  save(user: AuthUser) {
    localStorage.setItem(TOKEN_KEY, user.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify({ userId: user.userId, email: user.email }));
  },
  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  user(): { userId: string; email: string } | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isLoggedIn(): boolean {
    return !!this.token();
  },
};
