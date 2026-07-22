import { ScrollView, Pressable, } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";
import { DailyBriefingCard } from "@/components/daily-briefing-card";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const theme = useTheme();

  return (
    <ThemedView className="flex-1 py-2 px-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header section */}
        <ThemedView className="mb-3">
          <ThemedText type="sectionTitle" themeColor="text" className="">
            Welcome back, {user?.firstName || user?.email?.split("@")[0] || "User"}
          </ThemedText>
        </ThemedView>

        {/* Daily AI Briefing Card */}
        <DailyBriefingCard />

        {/* AI Second Brain Quick Action Card */}
        <Pressable onPress={() => router.push("/copilot" as any)}>
          <Card variant="elevated" className="rounded-2xl mb-6" style={{ backgroundColor: theme.backgroundElement }}>
            <CardContent className="flex-row items-center p-4">
              <ThemedView className="w-11 h-11 rounded-full items-center justify-center mr-3" background="backgroundElement">
                <MaterialDesignIcons name="shimmer" size={24} color="#7CC7A5" />
              </ThemedView>
              <ThemedView className="flex-1 mr-2" background="backgroundElement">
                <ThemedText type="sectionTitle" themeColor="text">
                  Dayloom AI Copilot
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={{ marginTop: 4 }}>
                  Query notes, synthesize agenda insights, and manage tasks with AI.
                </ThemedText>
              </ThemedView>
              <MaterialDesignIcons name="chevron-right" size={20} color={theme.textSecondary} />
            </CardContent>
          </Card>
        </Pressable>

        {/* Quick action grid */}
        <ThemedText type="sectionTitle" themeColor="text" className="mb-3">
          Quick Actions
        </ThemedText>
        <ThemedView className="flex-row justify-between mb-4">
          <Pressable className="flex-1 items-center" onPress={() => router.push("/notes/new" as any)}>
            <ThemedView background="backgroundSelected" className="w-15 h-15 rounded-full items-center justify-center mb-2">
              <MaterialDesignIcons name="plus" size={26} color={theme.primary} />
            </ThemedView>
            <ThemedText type="smallBold" themeColor="text" className="text-center">
              New Note
            </ThemedText>
          </Pressable>

          <Pressable className="flex-1 items-center" onPress={() => router.push("/notes" as any)}>
            <ThemedView background="backgroundSelected" className="w-15 h-15 rounded-full items-center justify-center mb-2">
              <MaterialDesignIcons name="note" size={24} color={theme.primary} />
            </ThemedView>
            <ThemedText type="smallBold" themeColor="text" className="text-center">
              Browse Notes
            </ThemedText>
          </Pressable>

          <Pressable className="flex-1 items-center" onPress={() => router.push("/tasks" as any)}>
            <ThemedView background="backgroundSelected" className="w-15 h-15 rounded-full items-center justify-center mb-2">
              <MaterialDesignIcons name="checkbox-marked" size={24} color={theme.primary} />
            </ThemedView>
            <ThemedText type="smallBold" themeColor="text" className="text-center">
              Tasks
            </ThemedText>
          </Pressable>
        </ThemedView>

      </ScrollView>
    </ThemedView>
  );
}
