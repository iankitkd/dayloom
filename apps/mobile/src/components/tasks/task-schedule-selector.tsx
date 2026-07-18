import React from "react";
import { View, Pressable } from "react-native";
import { Card, CardContent } from "../ui/card";
import { ThemedText } from "../themed-text";
import { TextInput } from "../ui/text-input";
import { useTheme } from "@/hooks/use-theme";
import { RecurrencePattern } from "@/api/tasks";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

import { QUICK_DATES, RECURRENCE_OPTIONS } from "@/constants/tasks";

interface TaskScheduleSelectorProps {
  dueDate: string;
  setDueDate: (date: string) => void;
  setDueDateShortcut: (shortcut: "today" | "tomorrow" | "nextWeek") => void;
  recurrencePattern: RecurrencePattern;
  setRecurrencePattern: (pattern: RecurrencePattern) => void;
  recurrenceEnd: string;
  setRecurrenceEnd: (date: string) => void;
}

export function TaskScheduleSelector({
  dueDate,
  setDueDate,
  setDueDateShortcut,
  recurrencePattern,
  setRecurrencePattern,
  recurrenceEnd,
  setRecurrenceEnd,
}: TaskScheduleSelectorProps) {
  const theme = useTheme();

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-4">
        {/* Due Date Input */}
        <View>
          <ThemedText
            type="label"
            themeColor="textSecondary"
            className="mb-2 text-xs tracking-wider"
          >
            Due Date (YYYY-MM-DD)
          </ThemedText>
          <TextInput
            placeholder="e.g. 2026-06-30"
            value={dueDate}
            onChangeText={setDueDate}
            containerStyle={{ marginBottom: 8 }}
            leftIcon={
              <MaterialDesignIcons
                name="calendar-month-outline"
                size={20}
                color={theme.textSecondary}
              />
            }
            rightIcon={
              dueDate ? (
                <Pressable onPress={() => setDueDate("")} className="active:opacity-75">
                  <MaterialDesignIcons name="close-circle" size={18} color={theme.textSecondary} />
                </Pressable>
              ) : undefined
            }
          />

          {/* Quick Date Shortcuts */}
          <View className="flex-row gap-2">
            {QUICK_DATES.map((shortcut) => {
              return (
                <Pressable
                  key={shortcut.value}
                  onPress={() => setDueDateShortcut(shortcut.value)}
                  className="flex-1 py-2 rounded-xl border items-center justify-center active:opacity-75"
                  style={{
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  }}
                >
                  <ThemedText type="small" themeColor="textSecondary" style={{ fontSize: 12 }}>
                    {shortcut.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Separator */}
        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 2 }} />

        {/* Recurrence Pattern Selection */}
        <View>
          <ThemedText
            type="label"
            themeColor="textSecondary"
            className="mb-2 text-xs tracking-wider"
          >
            Recurrence
          </ThemedText>
          <View className="flex-row gap-2 mb-3">
            {RECURRENCE_OPTIONS.map((opt) => {
              const active = recurrencePattern === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setRecurrencePattern(opt.value)}
                  className="flex-1 py-2 rounded-xl items-center border"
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
                      fontSize: 11,
                    }}
                  >
                    {opt.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          {/* Recurrence End Date Field (if recurrence is set) */}
          {recurrencePattern !== "NONE" && (
            <View className="mt-1">
              <ThemedText
                type="label"
                themeColor="textSecondary"
                className="mb-2 text-xs"
              >
                End Recurrence Date (YYYY-MM-DD)
              </ThemedText>
              <TextInput
                placeholder="e.g. 2026-12-31"
                value={recurrenceEnd}
                onChangeText={setRecurrenceEnd}
                containerStyle={{ marginBottom: 0 }}
                leftIcon={
                  <MaterialDesignIcons
                    name="calendar-end-outline"
                    size={20}
                    color={theme.textSecondary}
                  />
                }
                rightIcon={
                  recurrenceEnd ? (
                    <Pressable onPress={() => setRecurrenceEnd("")} className="active:opacity-75">
                      <MaterialDesignIcons name="close-circle" size={18} color={theme.textSecondary} />
                    </Pressable>
                  ) : undefined
                }
              />
            </View>
          )}
        </View>
      </CardContent>
    </Card>
  );
}
