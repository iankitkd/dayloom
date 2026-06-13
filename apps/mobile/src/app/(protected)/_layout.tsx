import { useAuthStore } from "@/store/auth.store";
import { Redirect, Stack } from "expo-router";

export default function ProtectedLayout() {
  const user = useAuthStore((s) => s.user);

  // Keep sure that if user is not logged in on app startup, redirect to login page
  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
