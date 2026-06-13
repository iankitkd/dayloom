import { Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "./themed-view";
import { ThemedText } from "./themed-text";
import { useAuthStore } from "@/store/auth.store";
import { useTheme } from "@/hooks/use-theme";

export function ProfileButton() {
  const router = useRouter();
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);

  return (
    <Pressable
      onPress={() => router.push("/profile")}
      className="active:opacity-70"
    >
      {user?.avatarUrl ? (
        <Image
          source={{ uri: user.avatarUrl }}
          className="w-11 h-11 rounded-full border"
          style={{ borderColor: theme.border }}
        />
      ) : (
        <ThemedView
          background="primarySoft"
          className="w-11 h-11 rounded-full border items-center justify-center"
          style={{ borderColor: theme.border }}
        >
          <ThemedText type="sectionTitle" themeColor="primary">
            {(user?.email?.[0] || "U").toUpperCase()}
          </ThemedText>
        </ThemedView>
      )}
    </Pressable>
  );
}
