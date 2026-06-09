import { DarkTheme, DefaultTheme, ThemeProvider, Stack, SplashScreen } from "expo-router";
import { StatusBar, useColorScheme, ActivityIndicator, View } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";

import "@/global.css";

import { Colors } from "@/constants/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/auth.store";
import { getAccessToken, getRefreshToken } from "@/utils/secure-store";
import { authApi } from "@/api/auth";

// Prevent the splash screen from auto-hiding until we check session
SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const appTheme = colorScheme === "dark" ? Colors.dark : Colors.light;
  const { setAuth, logout, isInitialized, setInitialized } = useAuthStore();

  const navigationTheme = {
    ...(colorScheme === "dark" ? DarkTheme : DefaultTheme),
    colors: {
      ...(colorScheme === "dark" ? DarkTheme.colors : DefaultTheme.colors),
      background: appTheme.background,
      card: appTheme.backgroundElement,
      primary: appTheme.primary,
      text: appTheme.text,
      border: appTheme.border,
    },
  };

  useEffect(() => {
    async function restoreSession() {
      try {
        const accessToken = await getAccessToken();
        const refreshToken = await getRefreshToken();

        if (accessToken || refreshToken) {
          const user = await authApi.getMe();
          const latestToken = (await getAccessToken()) || accessToken || "";
          setAuth(user, latestToken);
        }
      } catch (error) {
        console.warn("Failed to restore session automatically:", error);
        logout();
      } finally {
        setInitialized(true);
        // Hide splash screen since auth check is done
        await SplashScreen.hideAsync().catch(() => {});
      }
    }

    restoreSession();
  }, []);

  if (!isInitialized) {
    return (
      <View style={{ flex: 1, backgroundColor: appTheme.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={appTheme.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaView style={{ flex: 1, backgroundColor: appTheme.background }}>
          <StatusBar
            barStyle={
              colorScheme === "light" ? "dark-content" : "light-content"
            }
          />
          {/* <AnimatedSplashOverlay visible={loading} /> */}
          <Stack screenOptions={{ headerShown: false }} />
        </SafeAreaView>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
