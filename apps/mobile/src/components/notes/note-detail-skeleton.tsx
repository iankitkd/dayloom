import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { ThemedView } from "../themed-view";
import { useTheme } from "@/hooks/use-theme";

export function NoteDetailSkeleton() {
  const theme = useTheme();

  return (
    <ThemedView className="flex-1">
      {/* Header bar placeholder */}
      <View
        className="flex-row items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: theme.border }}
      >
        <Skeleton width={32} height={32} borderRadius={16} />
        <Skeleton width={120} height={18} borderRadius={4} />
        <Skeleton width={32} height={32} borderRadius={16} />
      </View>

      {/* Body Content Skeleton */}
      <View className="flex-1 p-5 gap-4">
        {/* Title Input placeholder */}
        <Skeleton width="80%" height={28} borderRadius={6} className="mt-2 mb-2" />

        {/* AI Summary box skeleton */}
        <View
          className="p-4 rounded-xl border mb-2 gap-2"
          style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
        >
          <Skeleton width="40%" height={14} borderRadius={4} />
          <Skeleton width="95%" height={12} borderRadius={4} />
          <Skeleton width="80%" height={12} borderRadius={4} />
        </View>

        {/* Text content blocks skeleton */}
        <View className="gap-3 mt-2">
          <Skeleton width="100%" height={16} borderRadius={4} />
          <Skeleton width="92%" height={16} borderRadius={4} />
          <Skeleton width="96%" height={16} borderRadius={4} />
          <Skeleton width="70%" height={16} borderRadius={4} />
          <Skeleton width="88%" height={16} borderRadius={4} />
          <Skeleton width="55%" height={16} borderRadius={4} />
        </View>
      </View>
    </ThemedView>
  );
}
