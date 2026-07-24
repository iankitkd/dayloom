import { useAuthStore } from "@/store/auth.store";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";

export default function Index() {
  const { user, isInitialized } = useAuthStore();
  const theme = useTheme();

  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (user) {
    return <Redirect href="/(protected)/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
