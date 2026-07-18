import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { ThemedText } from "../themed-text";
import { Task } from "@/api/tasks";
import { TaskCard } from "./task-card";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface CollapsibleTaskListProps {
  title: string;
  tasks: Task[];
  iconName: React.ComponentProps<typeof MaterialDesignIcons>["name"];
  iconColor: string;
  onTaskPress: (task: Task) => void;
  isCompletedSection?: boolean;
}

export function CollapsibleTaskList({
  title,
  tasks,
  iconName,
  iconColor,
  onTaskPress,
  isCompletedSection = false,
}: CollapsibleTaskListProps) {
  const theme = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (tasks.length === 0) return null;

  return (
    <View className="mb-4">
      {/* Header Pressable */}
      <Pressable
        onPress={() => setIsCollapsed(!isCollapsed)}
        className={`flex-row justify-between items-center py-2 mb-2 bg-transparent`}
      >
        <View className="flex-row items-center bg-transparent">
          <MaterialDesignIcons name={iconName} size={18} color={iconColor} className="mr-2" />
          <ThemedText
            type="smallBold"
            themeColor={isCompletedSection ? "textSecondary" : "text"}
            className="text-sm"
          >
            {title} ({tasks.length})
          </ThemedText>
        </View>
        <MaterialDesignIcons
          name={isCollapsed ? "chevron-right" : "chevron-down"}
          size={18}
          color={theme.textSecondary}
        />
      </Pressable>

      {/* Task Cards List */}
      {!isCollapsed &&
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            viewMode="list"
            onPress={() => onTaskPress(task)}
          />
        ))}
    </View>
  );
}
