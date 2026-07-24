import { useAuthStore } from "@/store/auth.store";
import { Redirect, Stack } from "expo-router";

export default function ProtectedLayout() {
  const { user, isInitialized } = useAuthStore();

  // Wait until auth state initialization finishes before deciding to redirect
  if (!isInitialized) {
    return null;
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
