import { useTheme } from "@/hooks/use-theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { ReactNode } from "react";
import { useColorScheme } from "react-native";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
      // gcTime: 1000 * 60 * 10, 
      retry: (failureCount, error: any) => {
        // Do NOT retry rate-limited (429) or unauthorized (401) requests
        if (error?.response?.status === 429 || error?.response?.status === 401) {
          return false;
        }
        return failureCount < 2;
      },
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();
  const appTheme = useTheme();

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

  return (
    <ThemeProvider value={navigationTheme}>
      <QueryClientProvider client={queryClient}>
        <KeyboardProvider>
          {children}
        </KeyboardProvider>
      </QueryClientProvider>
    </ThemeProvider >
  );
}