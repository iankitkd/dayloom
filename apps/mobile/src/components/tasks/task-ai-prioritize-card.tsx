import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface TaskAiPrioritizeCardProps {
  aiPrioritizationReason?: string | null;
  onAiPrioritize: () => void;
  isPending: boolean;
  hasTitleOrContent: boolean;
}

export function TaskAiPrioritizeCard({
  aiPrioritizationReason,
  onAiPrioritize,
  isPending,
  hasTitleOrContent,
}: TaskAiPrioritizeCardProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card
      variant="outlined"
      className="mb-4 rounded-2xl overflow-hidden"
      style={{
        backgroundColor: theme.primarySoft,
        borderColor: theme.primary,
        borderWidth: 1,
      }}
    >
      <CardContent className="p-4 pb-3">
        {/* Header Row (Always Visible) */}
        <Pressable
          onPress={() => setIsOpen(!isOpen)}
          className="flex-row items-center justify-between"
        >
          <View className="flex-row items-center">
            <MaterialDesignIcons
              name="auto-fix"
              size={18}
              color={theme.primary}
              style={{ marginRight: 6 }}
            />
            <ThemedText type="smallBold" themeColor="primary" className="text-xs uppercase tracking-wider">
              AI Auto-Prioritization
            </ThemedText>
          </View>
          <MaterialDesignIcons
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={20}
            color={theme.primary}
          />
        </Pressable>

        {/* Collapsible Body */}
        {isOpen && (
          <View className="mt-3 pt-3 border-t" style={{ borderTopWidth: 1, borderTopColor: theme.border }}>
            {aiPrioritizationReason ? (
              <ThemedText
                type="small"
                themeColor="text"
                className="leading-5 text-sm mb-4"
              >
                {aiPrioritizationReason}
              </ThemedText>
            ) : (
              <ThemedText
                type="small"
                themeColor="textSecondary"
                className="italic text-xs leading-4 mb-4"
              >
                Let Gemini analyze this task relative to your active workload to determine its optimal priority level.
              </ThemedText>
            )}

            {/* Run Button and Warning Info */}
            <View className="flex-row items-center justify-between mt-1 gap-4">
              <View style={{ flex: 1 }}>
                {!hasTitleOrContent && (
                  <ThemedText type="small" themeColor="accent" style={{ fontSize: 11, lineHeight: 14 }}>
                    Add a title and description to run AI.
                  </ThemedText>
                )}
              </View>

              <Button
                variant="primary"
                size="sm"
                onPress={onAiPrioritize}
                loading={isPending}
                disabled={!hasTitleOrContent}
                className="rounded-lg px-4 py-1.5 h-9"
                style={{ backgroundColor: hasTitleOrContent ? theme.primary : theme.border }}
              >
                <ThemedText
                  type="smallBold"
                  style={{
                    color: hasTitleOrContent ? theme.background : theme.textSecondary,
                    fontSize: 12,
                  }}
                >
                  Run AI
                </ThemedText>
              </Button>
            </View>
          </View>
        )}
      </CardContent>
    </Card>
  );
}
