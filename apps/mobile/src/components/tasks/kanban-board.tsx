import React from "react";
import { ScrollView, View, Dimensions, StyleSheet } from "react-native";
import { ThemedText } from "../themed-text";
import { Task, TaskStatus } from "@/api/tasks";
import { TaskCard } from "./task-card";
import { useTheme } from "@/hooks/use-theme";

interface KanbanBoardProps {
  tasks: Task[];
  onTaskPress: (id: string) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const COLUMN_WIDTH = SCREEN_WIDTH * 0.85;

export function KanbanBoard({ tasks, onTaskPress }: KanbanBoardProps) {
  const theme = useTheme();

  const columns: Array<{ title: string; status: TaskStatus; icon: string; color: string }> = [
    { title: "To Do", status: "TODO", icon: "checkbox-blank-circle-outline", color: theme.textSecondary },
    { title: "In Progress", status: "IN_PROGRESS", icon: "progress-clock", color: theme.warning },
    { title: "Done", status: "DONE", icon: "check-circle", color: theme.success },
  ];

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter((t) => t.status === status);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={COLUMN_WIDTH + 16}
      decelerationRate="fast"
      contentContainerStyle={styles.scrollContainer}
    >
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.status);

        return (
          <View
            key={column.status}
            style={[styles.columnContainer, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
            className="rounded-2xl border p-4 mr-4"
          >
            {/* Column Header */}
            <View className="flex-row justify-between items-center mb-4 pb-2 border-b" style={{ borderBottomColor: theme.border }}>
              <View className="flex-row items-center">
                <View
                  className="w-2.5 h-2.5 rounded-full mr-2"
                  style={{ backgroundColor: column.color }}
                />
                <ThemedText type="sectionTitle" themeColor="text" className="font-bold">
                  {column.title}
                </ThemedText>
              </View>

              {/* Count Badge */}
              <View
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: theme.background }}
              >
                <ThemedText type="smallBold" themeColor="textSecondary">
                  {columnTasks.length}
                </ThemedText>
              </View>
            </View>

            {/* Tasks List */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.tasksScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {columnTasks.length === 0 ? (
                <View className="flex-1 items-center justify-center py-10 opacity-60">
                  <ThemedText type="small" themeColor="textSecondary" className="text-center">
                    No tasks in this list
                  </ThemedText>
                </View>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    viewMode="kanban"
                    onPress={() => onTaskPress(task.id)}
                  />
                ))
              )}
            </ScrollView>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 4,
    paddingBottom: 20,
  },
  columnContainer: {
    width: COLUMN_WIDTH,
    minHeight: 350,
  },
  tasksScrollContent: {
    paddingBottom: 20,
  },
});
