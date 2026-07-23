import React from "react";
import { View, Pressable, ActivityIndicator, Alert } from "react-native";
import { Card, CardContent } from "@/components/ui/card";
import { ThemedText } from "@/components/themed-text";
import { MarkdownText } from "@/components/content/markdown-text";
import { useTheme } from "@/hooks/use-theme";
import { useRouter } from "expo-router";
import { useDailySummary, useRefreshDailySummary, useSmartRecommendations } from "@/api/ai";
import { AI_DAILY_LIMIT } from "@/constants/ai";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { DailyBriefingSkeleton } from "./dashboard-skeleton";

export function DailyBriefingCard() {
  const theme = useTheme();
  const router = useRouter();
  const { data: summaryData, isLoading: isSummaryLoading } = useDailySummary();
  const refreshMutation = useRefreshDailySummary();
  const { data: recommendations = [], isLoading: isRecsLoading } = useSmartRecommendations();

  const isBusy = isSummaryLoading || refreshMutation.isPending;

  const handleRefresh = async () => {
    try {
      await refreshMutation.mutateAsync();
    } catch (err) {
    }
  };

  return (
    <Card
      variant="default"
      className="rounded-2xl mb-4 overflow-hidden border"
      style={{
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border,
      }}
    >
      <CardContent className="p-4">
        {/* Header title, AI Badge & Refresh Button */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <View
              style={{ backgroundColor: theme.primarySoft }}
              className="w-7 h-7 rounded-xl items-center justify-center mr-2.5"
            >
              <MaterialDesignIcons name="star-four-points" size={16} color={theme.primary} />
            </View>
            <ThemedText type="sectionTitle" themeColor="text" className="text-sm font-bold">
              AI Daily Briefing
            </ThemedText>
          </View>

          <View className="flex-row items-center gap-2">
            {/* <View
              className="px-2.5 py-0.5 rounded-full border"
              style={{
                backgroundColor: theme.primarySoft,
                borderColor: theme.primary,
              }}
            >
              <ThemedText type="smallBold" themeColor="primary" style={{ fontSize: 10 }}>
                {refreshMutation.isPending ? "Generating..." : summaryData?.cached ? "Cached" : "Live AI"}
              </ThemedText>
            </View> */}

            <Pressable
              onPress={handleRefresh}
              disabled={isBusy}
              className="w-7 h-7 rounded-full items-center justify-center active:opacity-75 border"
              style={{
                backgroundColor: theme.primarySoft,
                borderColor: theme.primary,
              }}
            >
              {refreshMutation.isPending ? (
                <ActivityIndicator size="small" color={theme.primary} style={{ width: 14, height: 14 }} />
              ) : (
                <MaterialDesignIcons name="refresh" size={15} color={theme.primary} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Summary Content */}
        {isBusy ? (
          <DailyBriefingSkeleton />
        ) : (
          <View className="mb-2">
            <MarkdownText content={summaryData?.summary || "Ready to conquer your tasks today!"} />
          </View>
        )}

        {/* Smart Context Recommendation Nudges */}
        {!isRecsLoading && recommendations.length > 0 && (
          <View
            className="mt-3 pt-3 border-t gap-2"
            style={{ borderTopColor: theme.border }}
          >
            <View className="flex-row items-center mb-1">
              <MaterialDesignIcons
                name="lightbulb-on-outline"
                size={15}
                color={theme.primary}
                style={{ marginRight: 6 }}
              />
              <ThemedText type="smallBold" themeColor="primary" className="text-xs uppercase tracking-wider">
                Smart Focus Tips
              </ThemedText>
            </View>

            {recommendations.slice(0, 2).map((rec) => (
              <Pressable
                key={rec.id}
                onPress={() => {
                  if (rec.taskId) router.push(`/tasks/${rec.taskId}` as any);
                }}
                className="flex-row items-center p-2.5 rounded-xl border active:opacity-75"
                style={{
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.primarySoft,
                }}
              >
                <ThemedText
                  type="small"
                  themeColor="text"
                  className="text-xs flex-1 font-medium"
                  numberOfLines={2}
                >
                  {rec.message}
                </ThemedText>
                {rec.taskId && (
                  <MaterialDesignIcons
                    name="chevron-right"
                    size={16}
                    color={theme.primary}
                    style={{ marginLeft: 4 }}
                  />
                )}
              </Pressable>
            ))}
          </View>
        )}
      </CardContent>
    </Card>
  );
}
