import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from "expo-router";
import { StatusBar, useColorScheme } from "react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { useEffect, useState } from "react";

import "@/global.css";

import { Colors } from "@/constants/theme";
import { SafeAreaView } from "react-native-safe-area-context";
// import AnimatedSplashOverlay from "@/components/ui/AnimatedSplashOverlay";

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const appTheme = colorScheme === "dark" ? Colors.dark : Colors.light;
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

  // const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     setLoading(false);
  //   }, 2000);

  //   return () => clearTimeout(timer);
  // }, []);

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
