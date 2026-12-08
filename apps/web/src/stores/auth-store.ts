import { create } from "zustand";
import type { AuthenticatedUser } from "@erp/types";
import api from "../lib/api";

interface AuthState {
  user: AuthenticatedUser | null;
  status: "loading" | "authenticated" | "anonymous";
  hydrate: () => Promise<void>;
  setUser: (user: AuthenticatedUser) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "loading",
  hydrate: async () => {
    try {
      const { data } = await api.get<AuthenticatedUser>("/auth/me");
      set({ user: data, status: "authenticated" });
    } catch {
      set({ user: null, status: "anonymous" });
    }
  },
  setUser: (user) => set({ user, status: "authenticated" }),
  clearUser: () => set({ user: null, status: "anonymous" })
}));
