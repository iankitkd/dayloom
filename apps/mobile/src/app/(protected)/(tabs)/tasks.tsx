import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export default function TasksScreen() {
  const theme = useTheme();

  return (
    <ThemedView className="flex-1 py-2 px-4 justify-center items-center">
      <Card className="w-full max-w-sm">
        <CardContent className="items-center justify-center py-10">
          <MaterialDesignIcons name="checkbox-marked-outline" size={60} color={theme.primary} />
          <ThemedText type="subtitle" themeColor="text" className="mt-4 font-bold text-center">
            Tasks & Habits
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" className="mt-3 text-center leading-5">
            The productivity, habit-tracking, and daily task planner module is coming soon in the next MVP iteration!
          </ThemedText>
        </CardContent>
      </Card>
    </ThemedView>
  );
}
