import { Stack } from "expo-router";

export default function NotesStackLayout() {
  return (
    <Stack>
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen name="ask" options={{ headerShown: false }} />
    </Stack>
  );
}
