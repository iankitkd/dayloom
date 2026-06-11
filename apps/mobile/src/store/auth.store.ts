import { create } from "zustand";
import { deleteTokens, saveAccessToken, saveRefreshToken } from "@/lib/auth";

export type User = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  role?: string;
};

type AuthState = {
  user: User | null;
  isInitialized: boolean;

  setAuth: (user: User, token: string, refreshToken?: string) => void;
  logout: () => void;
  setInitialized: (val: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitialized: false,

  setAuth: (user, token, refreshToken) => {
    // Save access token securely in the background
    saveAccessToken(token);
    if (refreshToken) {
      saveRefreshToken(refreshToken);
    }
    set({
      user,
    });
  },

  logout: () => {
    // Clear storage in the background
    deleteTokens();
    set({
      user: null,
    });
  },

  setInitialized: (val) => set({ isInitialized: val }),
}));
