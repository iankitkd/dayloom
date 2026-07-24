import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { SplashScreen } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { getAccessToken, getTokens } from "@/lib/auth";
import { authApi } from "@/api/auth";

export function useAuthInitialization() {
  const { setAuth, logout, setInitialized } = useAuthStore();
  const appState = useRef(AppState.currentState);

  // Helper function to restore/validate session
  const restoreSession = async () => {
    try {
      const { accessToken, refreshToken } = await getTokens();

      if (accessToken || refreshToken) {
        const user = await authApi.getMe();
        const latestToken = (await getAccessToken()) || accessToken || "";
        await setAuth(user, latestToken);
      }
    } catch (error: any) {
      console.warn("Failed to restore session automatically:", error);

      // Check if the error is a temporary network or server-side failure.
      // We only skip logout for network failures or server errors (5xx).
      // For actual authentication failures (4xx) or local errors, we log out.
      const isNetworkError = error.isAxiosError && !error.response;
      const isServerError = error.isAxiosError && error.response && error.response.status >= 500;

      if (!isNetworkError && !isServerError) {
        logout();
      }
    }
  };

  useEffect(() => {
    async function initializeAuth() {
      try {
        await restoreSession();
      } finally {
        setInitialized(true);
        // Hide splash screen since auth check is done
        await SplashScreen.hideAsync().catch(() => { });
      }
    }

    initializeAuth();
  }, []);

  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      // Transitioning from background/inactive to active
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // Only check/refresh session if we actually have some tokens stored
        const { accessToken, refreshToken } = await getTokens();
        if (accessToken || refreshToken) {
          // console.log("App returned to foreground, checking session validity...");
          await restoreSession();
        }
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);
}
