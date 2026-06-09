import { create } from "zustand";
import { deleteAccessToken, deleteRefreshToken, saveAccessToken, saveRefreshToken } from "@/utils/secure-store";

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
  accessToken: string | null;
  isInitialized: boolean;

  setAuth: (user: User, token: string, refreshToken?: string) => void;
  logout: () => void;
  setInitialized: (val: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isInitialized: false,

  setAuth: (user, token, refreshToken) => {
    // Save access token securely in the background
    saveAccessToken(token);
    if (refreshToken) {
      saveRefreshToken(refreshToken);
    }
    set({
      user,
      accessToken: token,
    });
  },

  logout: () => {
    // Clear storage in the background
    deleteAccessToken();
    deleteRefreshToken();
    set({
      user: null,
      accessToken: null,
    });
  },

  setInitialized: (val) => set({ isInitialized: val }),
}));
