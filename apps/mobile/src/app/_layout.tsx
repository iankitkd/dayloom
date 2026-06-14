import { Stack, SplashScreen } from "expo-router";
import { StatusBar, useColorScheme } from "react-native";

import "@/global.css";

import { useAuthInitialization } from "@/hooks/use-auth-initialization";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppProviders } from "@/providers/app-providers";
import { useTheme } from "@/hooks/use-theme";

// Prevent the splash screen from auto-hiding until we check session
SplashScreen.preventAutoHideAsync().catch(() => { });


export default function RootLayout() {
  const colorScheme = useColorScheme();
  const appTheme = useTheme();

  useAuthInitialization();

  return (
    <AppProviders>
      <SafeAreaView style={{ flex: 1, backgroundColor: appTheme.background }}>
        <StatusBar barStyle={colorScheme === "light" ? "dark-content" : "light-content"} />
        {/* <AnimatedSplashOverlay visible={true} /> */}
        <Stack screenOptions={{ headerShown: false }} />
      </SafeAreaView>
    </AppProviders>
  );
}
