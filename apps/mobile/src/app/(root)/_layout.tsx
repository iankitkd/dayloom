import { useAuthStore } from "@/store/auth.store";
import { Redirect, Stack } from "expo-router";

export default function ProtectedLayout() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
