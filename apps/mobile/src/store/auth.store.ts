import { create } from "zustand";
import { deleteTokens, saveAccessToken, saveRefreshToken } from "@/lib/auth";
import { queryClient } from "@/providers/app-providers";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

export type User = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  role?: string;
  googleAccessToken?: string | null;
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

  logout: async () => {
    try {
      // Clear in-memory query cache to prevent user data leakage across sessions
      queryClient.clear();

      const hasPlayServices = await GoogleSignin.hasPlayServices();
      if (hasPlayServices) {
        await GoogleSignin.signOut();
      }

      // Clear storage in the background
      deleteTokens();
      set({
        user: null,
      });
    } catch (error) {
      console.error(error);
    }
  },

  setInitialized: (val) => set({ isInitialized: val }),
}));
