import React from "react";
import { View, Pressable, ActivityIndicator } from "react-native";
import { Card, CardContent } from "../ui/card";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import { TaskStatus, TaskPriority } from "@/api/tasks";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

import { TASK_STATUS_OPTIONS, TASK_PRIORITY_OPTIONS } from "@/constants/tasks";

interface TaskStatusPrioritySelectorProps {
  isNew: boolean;
  status: TaskStatus;
  setStatus: (status: TaskStatus) => void;
  priority: TaskPriority;
  setPriority: (priority: TaskPriority) => void;
  onAiPrioritize?: () => void;
  isAiPending?: boolean;
  aiReason?: string;
  hasTitleOrContent?: boolean;
}

export function TaskStatusPrioritySelector({
  isNew,
  status,
  setStatus,
  priority,
  setPriority,
  onAiPrioritize,
  isAiPending = false,
  aiReason,
  hasTitleOrContent = true,
}: TaskStatusPrioritySelectorProps) {
  const theme = useTheme();
  const isDark = theme.text === "#F3F4F6";

  const getPriorityStyles = (pr: TaskPriority, active: boolean) => {
    if (!active) {
      return {
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border,
        textColor: theme.textSecondary,
      };
    }

    switch (pr) {
      case "LOW":
        return {
          backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
          borderColor: theme.border,
          textColor: theme.textSecondary,
        };
      case "MEDIUM":
        return {
          backgroundColor: theme.backgroundSelected,
          borderColor: theme.primary,
          textColor: theme.primary,
        };
      case "HIGH":
        return {
          backgroundColor: theme.accentSoft,
          borderColor: theme.accent,
          textColor: theme.accent,
        };
      case "URGENT":
        return {
          backgroundColor: isDark ? "#3A1B1B" : "#FEE2E2",
          borderColor: isDark ? "#F87171" : "#EF4444",
          textColor: isDark ? "#F87171" : "#EF4444",
        };
      default:
        return {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          textColor: theme.textSecondary,
        };
    }
  };

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-4">
        {/* Status selection (only if not new) */}
        {!isNew && (
          <View>
            <ThemedText
              type="label"
              themeColor="textSecondary"
              className="mb-2.5 text-xs tracking-wider"
            >
              Status
            </ThemedText>
            <View className="flex-row gap-2">
              {TASK_STATUS_OPTIONS.map((st) => {
                const active = status === st.value;
                return (
                  <Pressable
                    key={st.value}
                    onPress={() => setStatus(st.value)}
                    className="flex-1 py-2.5 rounded-xl items-center border"
                    style={{
                      backgroundColor: active ? theme.primarySoft : theme.backgroundElement,
                      borderColor: active ? theme.primary : theme.border,
                      borderWidth: 1.5,
                    }}
                  >
                    <ThemedText
                      type="smallBold"
                      style={{
                        color: active ? theme.primary : theme.textSecondary,
                      }}
                    >
                      {st.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Separator line between status & priority if not new */}
        {!isNew && (
          <View
            style={{
              height: 1,
              backgroundColor: theme.border,
              marginVertical: 2,
            }}
          />
        )}

        {/* Priority Section */}
        <View>
          <View className="flex-row items-center justify-between mb-2.5">
            <ThemedText
              type="label"
              themeColor="textSecondary"
              className="text-xs tracking-wider"
            >
              Priority
            </ThemedText>
            {onAiPrioritize && (
              <Pressable
                onPress={onAiPrioritize}
                disabled={isAiPending || !hasTitleOrContent}
                className="flex-row items-center px-2.5 py-1 rounded-xl border active:opacity-70"
                style={{
                  borderColor: theme.primary,
                  backgroundColor: theme.primarySoft,
                  opacity: hasTitleOrContent ? 1 : 0.5,
                }}
              >
                {isAiPending ? (
                  <ActivityIndicator size="small" color={theme.primary} style={{ marginRight: 4 }} />
                ) : (
                  <MaterialDesignIcons name="star-four-points" size={14} color={theme.primary} style={{ marginRight: 4 }} />
                )}
                <ThemedText type="smallBold" themeColor="primary" className="text-xs">
                  AI Prioritize
                </ThemedText>
              </Pressable>
            )}
          </View>

          <View className="flex-row gap-2">
            {TASK_PRIORITY_OPTIONS.map((pr) => {
              const active = priority === pr.value;
              const styles = getPriorityStyles(pr.value, active);

              return (
                <Pressable
                  key={pr.value}
                  onPress={() => setPriority(pr.value)}
                  className="flex-1 py-2.5 rounded-xl items-center border"
                  style={{
                    backgroundColor: styles.backgroundColor,
                    borderColor: styles.borderColor,
                    borderWidth: 1.5,
                  }}
                >
                  <ThemedText
                    type="smallBold"
                    style={{
                      color: styles.textColor,
                    }}
                  >
                    {pr.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {/* AI Prioritization Reasoning Hint */}
          {aiReason ? (
            <View
              className="mt-3 p-3 rounded-xl border flex-row items-start"
              style={{
                backgroundColor: theme.primarySoft,
                // borderColor: theme.primary,
              }}
            >
              <MaterialDesignIcons name="lightbulb-on-outline" size={16} color={theme.primary} style={{ marginRight: 6, marginTop: 2 }} />
              <ThemedText type="small" themeColor="text" className="flex-1 text-xs leading-4">
                {aiReason}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </CardContent>
    </Card>
  );
}
