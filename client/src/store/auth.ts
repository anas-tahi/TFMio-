import { create } from "zustand";
import api from "../lib/api";
import type { User, AuthResponse } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loadMe: () => Promise<void>;
  setToken: (token: string) => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("tfestudio_token"),
  loading: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
      localStorage.setItem("tfestudio_token", data.token);
      set({ user: data.user, token: data.token, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem("tfestudio_token");
    set({ user: null, token: null });
  },

  loadMe: async () => {
    const token = localStorage.getItem("tfestudio_token");
    if (!token) return;
    set({ loading: true });
    try {
      const { data } = await api.get<{ user: User }>("/auth/me");
      set({ user: data.user, token, loading: false });
    } catch {
      localStorage.removeItem("tfestudio_token");
      set({ user: null, token: null, loading: false });
    }
  },

  // Used after account activation: we already have a fresh token from the
  // backend, so just store it and fetch the user, instead of logging in again.
  setToken: async (token: string) => {
    localStorage.setItem("tfestudio_token", token);
    set({ token, loading: true });
    try {
      const { data } = await api.get<{ user: User }>("/auth/me");
      set({ user: data.user, loading: false });
    } catch {
      localStorage.removeItem("tfestudio_token");
      set({ user: null, token: null, loading: false });
    }
  },
}));