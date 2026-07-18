import React from "react";
import { View, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { ThemedText } from "../themed-text";
import { Card, CardContent } from "../ui/card";
import { Task, TaskPriority, TaskStatus, useUpdateTask } from "@/api/tasks";
import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/utils";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  viewMode?: "list" | "kanban";
}

export function TaskCard({ task, onPress, viewMode = "list" }: TaskCardProps) {
  const theme = useTheme();
  const updateMutation = useUpdateTask();

  const isPending = updateMutation.isPending && updateMutation.variables?.id === task.id;
  const targetStatus = updateMutation.variables?.payload?.status;

  const isCheckboxLoading = isPending && (
    viewMode === "list" || 
    (task.status === "TODO" && targetStatus === "DONE") ||
    (task.status === "DONE" && targetStatus === "TODO") ||
    (task.status === "IN_PROGRESS" && targetStatus === "DONE")
  );

  const isStartLoading = isPending && task.status === "TODO" && targetStatus === "IN_PROGRESS";
  const isDeferLoading = isPending && task.status === "IN_PROGRESS" && targetStatus === "TODO";
  const isDoneButtonLoading = isPending && task.status === "IN_PROGRESS" && targetStatus === "DONE";
  const isReopenLoading = isPending && task.status === "DONE" && targetStatus === "IN_PROGRESS";

  const handleToggleComplete = (e: any) => {
    e.stopPropagation();
    updateMutation.mutate({
      id: task.id,
      payload: { isCompleted: !task.isCompleted, status: !task.isCompleted ? "DONE" : "TODO" },
    });
  };

  const handleChangeStatus = (newStatus: TaskStatus) => {
    updateMutation.mutate({
      id: task.id,
      payload: {
        status: newStatus,
        isCompleted: newStatus === "DONE",
      },
    });
  };

  // Determine badge colors based on priority
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case "LOW":
        return {
          bg: theme.border,
          text: theme.textSecondary,
        };
      case "MEDIUM":
        return {
          bg: theme.backgroundSelected,
          text: theme.primary,
        };
      case "HIGH":
        return {
          bg: theme.accentSoft,
          text: theme.accent,
        };
      case "URGENT":
        return {
          bg: "#FEE2E2",
          text: "#EF4444",
        };
    }
  };

  const priorityStyle = getPriorityStyle(task.priority);

  // Check if due date is overdue
  const isOverdue =
    task.dueDate &&
    !task.isCompleted &&
    new Date(task.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  const formattedDueDate = task.dueDate ? formatDate(task.dueDate) : null;

  // Subtask progress
  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <Pressable onPress={onPress} className="mb-3">
      <Card variant={task.isCompleted ? "default" : "elevated"} style={task.isCompleted ? { opacity: 0.7 } : {}}>
        <CardContent className="p-4">
          <View className="flex-row items-start">
            {/* Completion Checkbox */}
            {isCheckboxLoading ? (
              <View className="mr-3 mt-1 justify-center items-center" style={{ width: 24, height: 24 }}>
                <ActivityIndicator size="small" color={theme.primary} />
              </View>
            ) : (
              <Pressable onPress={handleToggleComplete} disabled={isPending} className="mr-3 mt-1 active:opacity-75">
                <MaterialDesignIcons
                  name={task.isCompleted ? "checkbox-marked-circle" : "checkbox-blank-circle-outline"}
                  size={24}
                  color={task.isCompleted ? theme.primary : theme.textSecondary}
                />
              </Pressable>
            )}

            {/* Content Area */}
            <View className="flex-1">
              {/* Title & Priority Badge */}
              <View className="flex-row justify-between items-start flex-wrap mb-1">
                <ThemedText
                  type="sectionTitle"
                  themeColor="text"
                  numberOfLines={2}
                  className={`flex-1 font-semibold text-base mr-2 ${task.isCompleted ? "line-through text-gray-400" : ""}`}
                >
                  {task.title}
                </ThemedText>

                <View
                  className="px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: priorityStyle.bg }}
                >
                  <ThemedText
                    type="smallBold"
                    style={{ color: priorityStyle.text, fontSize: 10 }}
                  >
                    {task.priority}
                  </ThemedText>
                </View>
              </View>

              {/* Description */}
              {task.description ? (
                <ThemedText
                  type="default"
                  themeColor="textSecondary"
                  numberOfLines={2}
                  className="text-xs leading-4 mb-2.5"
                >
                  {task.description}
                </ThemedText>
              ) : null}

              {/* Tags & Categories Row */}
              {(task.category || task.tags?.length > 0) && (
                <View className="flex-row items-center flex-wrap gap-1 mb-2">
                  {/* Category Badge */}
                  {task.category && (
                    <View
                      className="flex-row items-center px-1.5 py-0.5 rounded mr-1.5"
                      style={{ backgroundColor: theme.backgroundSelected }}
                    >
                      <View
                        className="w-2 h-2 rounded-full mr-1"
                        style={{ backgroundColor: task.category.color || theme.primary }}
                      />
                      <ThemedText type="small" themeColor="text" style={{ fontSize: 10 }}>
                        {task.category.name}
                      </ThemedText>
                    </View>
                  )}

                  {/* Tags */}
                  {task.tags.map((tag) => (
                    <View
                      key={tag.id}
                      className="px-1.5 py-0.5 rounded mr-1"
                      style={{ backgroundColor: theme.border }}
                    >
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 9 }}>
                        #{tag.name}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              )}

              {/* Footer Row: Due Date, Subtasks, Recurrence */}
              {(task.dueDate || task.subtasks?.length > 0) && (
                <View className="flex-row justify-between items-center flex-wrap pt-2 mt-1 border-t" style={{ borderTopColor: theme.border }}>
                  {/* Due Date & Recurrence */}
                  <View className="flex-row items-center">
                    {formattedDueDate && (
                      <View className="flex-row items-center mr-3">
                        <MaterialDesignIcons
                          name="calendar-clock"
                          size={14}
                          color={isOverdue ? "#EF4444" : theme.textSecondary}
                          className="mr-1"
                        />
                        <ThemedText
                          type="small"
                          style={{
                            color: isOverdue ? "#EF4444" : theme.textSecondary,
                            fontSize: 11,
                            fontWeight: isOverdue ? "bold" : "normal",
                          }}
                        >
                          {formattedDueDate}
                        </ThemedText>
                      </View>
                    )}

                    {task.recurrencePattern !== "NONE" && (
                      <View className="flex-row items-center">
                        <MaterialDesignIcons
                          name="autorenew"
                          size={14}
                          color={theme.primary}
                          className="mr-0.5"
                        />
                        <ThemedText type="small" themeColor="primary" style={{ fontSize: 11 }}>
                          {task.recurrencePattern.toLowerCase()}
                        </ThemedText>
                      </View>
                    )}
                  </View>

                  {/* Subtask count */}
                  {totalSubtasks > 0 && (
                    <View className="flex-row items-center">
                      <MaterialDesignIcons
                        name="format-list-checks"
                        size={14}
                        color={theme.textSecondary}
                        className="mr-1"
                      />
                      <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 11 }}>
                        {completedSubtasks}/{totalSubtasks}
                      </ThemedText>
                    </View>
                  )}
                </View>
              )}

              {/* Quick Action Navigation in Kanban Mode */}
              {viewMode === "kanban" && (
                <View className="flex-row justify-end items-center mt-1 pt-2 gap-2" style={{ borderTopColor: theme.border }}>
                  {task.status === "TODO" && (
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        handleChangeStatus("IN_PROGRESS");
                      }}
                      disabled={isPending}
                      className="flex-row items-center px-2 py-1 rounded"
                      style={{ backgroundColor: theme.primarySoft, minWidth: 50, justifyContent: "center" }}
                    >
                      {isStartLoading ? (
                        <ActivityIndicator size="small" color={theme.primary} style={{ transform: [{ scale: 0.8 }] }} />
                      ) : (
                        <>
                          <ThemedText type="smallBold" themeColor="primary" style={{ fontSize: 10 }} className="mr-0.5">
                            Start
                          </ThemedText>
                          <MaterialDesignIcons name="chevron-right" size={12} color={theme.primary} />
                        </>
                      )}
                    </Pressable>
                  )}

                  {task.status === "IN_PROGRESS" && (
                    <>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          handleChangeStatus("TODO");
                        }}
                        disabled={isPending}
                        className="flex-row items-center px-2 py-1 rounded"
                        style={{ backgroundColor: theme.border, minWidth: 50, justifyContent: "center" }}
                      >
                        {isDeferLoading ? (
                          <ActivityIndicator size="small" color={theme.textSecondary} style={{ transform: [{ scale: 0.8 }] }} />
                        ) : (
                          <>
                            <MaterialDesignIcons name="chevron-left" size={12} color={theme.textSecondary} />
                            <ThemedText type="smallBold" themeColor="textSecondary" style={{ fontSize: 10 }} className="ml-0.5">
                              Defer
                            </ThemedText>
                          </>
                        )}
                      </Pressable>

                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          handleChangeStatus("DONE");
                        }}
                        disabled={isPending}
                        className="flex-row items-center px-2 py-1 rounded"
                        style={{ backgroundColor: theme.primarySoft, minWidth: 50, justifyContent: "center" }}
                      >
                        {isDoneButtonLoading ? (
                          <ActivityIndicator size="small" color={theme.primary} style={{ transform: [{ scale: 0.8 }] }} />
                        ) : (
                          <>
                            <ThemedText type="smallBold" themeColor="primary" style={{ fontSize: 10 }} className="mr-0.5">
                              Done
                            </ThemedText>
                            <MaterialDesignIcons name="check" size={12} color={theme.primary} />
                          </>
                        )}
                      </Pressable>
                    </>
                  )}

                  {task.status === "DONE" && (
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        handleChangeStatus("IN_PROGRESS");
                      }}
                      disabled={isPending}
                      className="flex-row items-center px-2 py-1 rounded"
                      style={{ backgroundColor: theme.border, minWidth: 55, justifyContent: "center" }}
                    >
                      {isReopenLoading ? (
                        <ActivityIndicator size="small" color={theme.textSecondary} style={{ transform: [{ scale: 0.8 }] }} />
                      ) : (
                        <>
                          <MaterialDesignIcons name="chevron-left" size={12} color={theme.textSecondary} />
                          <ThemedText type="smallBold" themeColor="textSecondary" style={{ fontSize: 10 }} className="ml-0.5">
                            Reopen
                          </ThemedText>
                        </>
                      )}
                    </Pressable>
                  )}
                </View>
              )}
            </View>
          </View>
        </CardContent>
      </Card>
    </Pressable>
  );
}
