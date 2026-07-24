import { useState } from 'react';
import { GoogleSignin, isErrorWithCode, statusCodes } from "@react-native-google-signin/google-signin";

import { authApi } from '@/api/auth';
import { calendarApi } from '@/api/calendar';
import { useAuthStore } from '@/store/auth.store';
import { useRouter } from 'expo-router';

// Configure native Google Sign-in
GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  offlineAccess: true,
  scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
});

export function useGoogleAuth() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Unified trigger function for mobile
  const promptAsync = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      await GoogleSignin.hasPlayServices();

      // await GoogleSignin.signOut();

      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      const serverAuthCode = userInfo.data?.serverAuthCode;

      if (!idToken) {
        if (userInfo.type === "cancelled") {
          throw new Error("Google sign-in was cancelled");
        }
        throw new Error("No ID Token returned from Google Sign-In");
      }

      const data = await authApi.googleLogin(idToken);
      const { user, accessToken, refreshToken } = data;
      await setAuth(user, accessToken, refreshToken);

      // Silently sync calendar tokens on login using the authorization code
      if (serverAuthCode) {
        try {
          await calendarApi.connectGoogle({
            serverAuthCode: serverAuthCode,
          });
        } catch (syncErr) {
          console.warn("Failed to sync Google Calendar tokens during login:", syncErr);
        }
      }

      router.replace("/(protected)/(tabs)");
      return { type: 'success' };
    } catch (error: any) {
      let message = "Google Authentication failed";
      let type = "error";

      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.SIGN_IN_CANCELLED:
            message = "Google sign-in was cancelled";
            type = "cancel";
            break;

          case statusCodes.IN_PROGRESS:
            message = "Google sign-in is already in progress";
            break;

          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            message = "Google Play Services is not available or needs updating";
            break;

          case statusCodes.SIGN_IN_REQUIRED:
            message = "Please sign in with your Google account";
            break;

          default:
            message = error.message || "Unknown Google sign-in error";
        }
      } else {
        // non-Google error
        message = error?.message || message;
      }
      setAuthError(message);
      return { type, message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    promptAsync,
    googleAuthError: authError,
    googleIsLoading: isLoading,
  };
}