import { View, Pressable, ActivityIndicator } from "react-native";
import { Card } from "@/components/ui/card";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useRouter } from "expo-router";
import { Task, TaskPriority, useUpdateTask } from "@/api/tasks";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { FocusTasksSkeleton } from "./dashboard-skeleton";

interface FocusTasksProps {
  tasks: Task[];
  isLoading: boolean;
}

export function FocusTasks({ tasks, isLoading }: FocusTasksProps) {
  const theme = useTheme();
  const router = useRouter();
  const isDark = theme.text === "#F3F4F6";
  const updateTaskMutation = useUpdateTask();

  const handleToggleTask = (task: Task) => {
    updateTaskMutation.mutate({
      id: task.id,
      payload: {
        isCompleted: !task.isCompleted,
        status: !task.isCompleted ? "DONE" : "TODO",
      },
    });
  };

  const getPriorityBadgeStyle = (pr: TaskPriority) => {
    switch (pr) {
      case "URGENT":
        return { bg: isDark ? "#3A1B1B" : "#FEE2E2", text: isDark ? "#F87171" : "#EF4444" };
      case "HIGH":
        return { bg: theme.accentSoft, text: theme.accent };
      case "MEDIUM":
        return { bg: theme.backgroundSelected, text: theme.primary };
      default:
        return { bg: theme.backgroundElement, text: theme.textSecondary };
    }
  };

  return (
    <Card variant="default" className="rounded-2xl mb-4 p-4">
      <View className="flex-row items-center justify-between mb-3">
        <ThemedText type="sectionTitle" themeColor="text" className="text-sm font-bold">
          Priority Tasks
        </ThemedText>
        <Pressable onPress={() => router.push("/tasks")} className="active:opacity-75">
          <ThemedText type="smallBold" themeColor="primary" className="text-xs">
            View All
          </ThemedText>
        </Pressable>
      </View>

      {isLoading ? (
        <FocusTasksSkeleton />
      ) : tasks.length > 0 ? (
        <View className="gap-2">
          {tasks.map((t) => {
            const badge = getPriorityBadgeStyle(t.priority);
            const isUpdating =
              updateTaskMutation.isPending &&
              updateTaskMutation.variables?.id === t.id;

            return (
              <View
                key={t.id}
                className="flex-row items-center justify-between p-3 rounded-xl border"
                style={{
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.border,
                }}
              >
                <Pressable
                  onPress={() => handleToggleTask(t)}
                  disabled={isUpdating}
                  className="p-1 mr-2 active:opacity-75"
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color={theme.primary} style={{ width: 22, height: 22 }} />
                  ) : (
                    <MaterialDesignIcons
                      name="checkbox-blank-outline"
                      size={22}
                      color={theme.textSecondary}
                    />
                  )}
                </Pressable>

                <Pressable
                  onPress={() => router.push(`/tasks/${t.id}` as any)}
                  className="flex-1 mr-2"
                >
                  <ThemedText type="default" themeColor="text" className="text-sm font-medium">
                    {t.title}
                  </ThemedText>
                </Pressable>

                <View
                  className="px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: badge.bg }}
                >
                  <ThemedText
                    type="smallBold"
                    style={{ color: badge.text, fontSize: 10 }}
                  >
                    {t.priority}
                  </ThemedText>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View className="items-center py-4">
          <MaterialDesignIcons name="check-decagram-outline" size={32} color={theme.primary} style={{ marginBottom: 4 }} />
          <ThemedText type="small" themeColor="textSecondary" className="text-center text-xs">
            All priority tasks completed for today!
          </ThemedText>
        </View>
      )}
    </Card>
  );
}
