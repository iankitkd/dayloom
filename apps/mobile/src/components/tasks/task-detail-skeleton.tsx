import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { ThemedView } from "../themed-view";
import { useTheme } from "@/hooks/use-theme";

export function TaskDetailSkeleton() {
  const theme = useTheme();

  return (
    <ThemedView className="flex-1">
      {/* Header bar placeholder */}
      <View
        className="flex-row items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: theme.border }}
      >
        <Skeleton width={32} height={32} borderRadius={16} />
        <Skeleton width={110} height={18} borderRadius={4} />
        <Skeleton width={32} height={32} borderRadius={16} />
      </View>

      {/* Body Content Skeleton */}
      <View className="flex-1 p-5 gap-5">
        {/* Title Input placeholder */}
        <Skeleton width="85%" height={26} borderRadius={6} className="mt-1" />

        {/* Priority & Status pills selector skeleton */}
        <View className="flex-row gap-3">
          <Skeleton width={110} height={36} borderRadius={18} />
          <Skeleton width={110} height={36} borderRadius={18} />
        </View>

        {/* Description box skeleton */}
        <View className="gap-2 mt-1">
          <Skeleton width="30%" height={14} borderRadius={4} />
          <View
            className="p-4 rounded-xl border gap-2"
            style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
          >
            <Skeleton width="100%" height={14} borderRadius={4} />
            <Skeleton width="85%" height={14} borderRadius={4} />
            <Skeleton width="60%" height={14} borderRadius={4} />
          </View>
        </View>

        {/* Subtasks Section Skeleton */}
        <View className="gap-2.5 mt-2">
          <Skeleton width="35%" height={16} borderRadius={4} />
          {[1, 2, 3].map((key) => (
            <View
              key={key}
              className="flex-row items-center p-3 rounded-xl border"
              style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
            >
              <Skeleton width={18} height={18} borderRadius={5} className="mr-3" />
              <Skeleton width="70%" height={14} borderRadius={4} />
            </View>
          ))}
        </View>
      </View>
    </ThemedView>
  );
}
