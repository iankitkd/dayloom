import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { useTheme } from "@/hooks/use-theme";

export function TaskCardSkeleton() {
  const theme = useTheme();

  return (
    <View
      className="p-4 mb-3 rounded-2xl border"
      style={{
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-3">
          <Skeleton width={20} height={20} borderRadius={6} className="mr-3" />
          <View className="flex-1 gap-1.5">
            <Skeleton width="75%" height={16} borderRadius={4} />
            <Skeleton width="45%" height={12} borderRadius={4} />
          </View>
        </View>
        <Skeleton width={52} height={24} borderRadius={8} />
      </View>
      <View className="flex-row items-center gap-2 mt-3 pt-2.5 border-t" style={{ borderColor: theme.border }}>
        <Skeleton width={70} height={18} borderRadius={6} />
        <Skeleton width={80} height={18} borderRadius={6} />
      </View>
    </View>
  );
}

export function TasksListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <View className="px-4 pt-3 pb-20">
      {Array.from({ length: count }).map((_, index) => (
        <TaskCardSkeleton key={index} />
      ))}
    </View>
  );
}
