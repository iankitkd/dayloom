import { View, ActivityIndicator } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { MarkdownText } from "@/components/content/markdown-text";
import { useTheme } from "@/hooks/use-theme";
import { useDailySummary, useSmartRecommendations } from "@/api/ai";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export function DailyBriefingCard() {
  const theme = useTheme();
  const { data: summaryData, isLoading: isSummaryLoading } = useDailySummary();
  const { data: recommendations = [], isLoading: isRecsLoading } = useSmartRecommendations();

  return (
    <View
      style={{
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border,
      }}
      className="m-4 p-4 border rounded-2xl shadow-sm"
    >
      {/* Header title */}
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <View
            style={{ backgroundColor: theme.primarySoft }}
            className="w-6 h-6 rounded-full items-center justify-center mr-2"
          >
            <MaterialDesignIcons name="star-four-points" size={14} color={theme.text} />
          </View>
          <ThemedText className="font-bold text-base">Daily AI Briefing</ThemedText>
        </View>
        <ThemedText type="small" themeColor="textSecondary">Today</ThemedText>
      </View>

      {/* Summary Content */}
      {isSummaryLoading ? (
        <ActivityIndicator size="small" color={theme.primary} className="py-4" />
      ) : (
        <View className="mb-2">
          <MarkdownText content={summaryData?.summary || "Ready to conquer your tasks today!"} />
        </View>
      )}

      {/* Smart Context Recommendation Nudges */}
      {!isRecsLoading && recommendations.length > 0 && (
        <View className="mt-1 pt-2 border-t flex-row items-center" style={{ borderTopColor: theme.border }}>
          <MaterialDesignIcons name="lightbulb-on-outline" size={16} color={theme.primary} className="mr-2" />
          <ThemedText className="text-xs flex-1 font-medium" themeColor="primary" numberOfLines={1}>
            {recommendations[0].message}
          </ThemedText>
        </View>
      )}
    </View>
  );
}
