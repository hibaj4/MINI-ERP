import { create } from 'zustand';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'SUPERVISOR' | 'OPERATOR' | 'CLIENT';
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Load from localStorage on init
  const stored = localStorage.getItem('auth-storage');
  const initial = stored ? JSON.parse(stored) : { user: null, token: null, isAuthenticated: false };

  return {
    user: initial.user,
    token: initial.token,
    isAuthenticated: initial.isAuthenticated,
    login: async (email: string, password: string) => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const data = await response.json();
      const state = {
        user: data.data.user,
        token: data.data.token,
        isAuthenticated: true,
      };
      set(state);
      localStorage.setItem('auth-storage', JSON.stringify(state));
    },
    logout: () => {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
      localStorage.removeItem('auth-storage');
    },
    setUser: (user: User) => {
      set({ user });
      const current = localStorage.getItem('auth-storage');
      if (current) {
        const parsed = JSON.parse(current);
        parsed.user = user;
        localStorage.setItem('auth-storage', JSON.stringify(parsed));
      }
    },
    setToken: (token: string) => {
      set({ token, isAuthenticated: true });
      const current = localStorage.getItem('auth-storage');
      if (current) {
        const parsed = JSON.parse(current);
        parsed.token = token;
        parsed.isAuthenticated = true;
        localStorage.setItem('auth-storage', JSON.stringify(parsed));
      }
    },
  };
});

