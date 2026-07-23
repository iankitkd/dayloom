import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { useTheme } from "@/hooks/use-theme";

export function TodayAgendaSkeleton() {
  const theme = useTheme();

  return (
    <View className="gap-2">
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          className="flex-row items-center justify-between p-3 rounded-xl border"
          style={{
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          }}
        >
          <View className="flex-row items-center flex-1 mr-2">
            <Skeleton width={32} height={32} borderRadius={16} className="mr-2.5" />
            <View className="flex-1 gap-1.5">
              <Skeleton width="70%" height={14} borderRadius={4} />
              <Skeleton width="40%" height={11} borderRadius={4} />
            </View>
          </View>
          <Skeleton width={50} height={20} borderRadius={10} />
        </View>
      ))}
    </View>
  );
}

export function FocusTasksSkeleton() {
  const theme = useTheme();

  return (
    <View className="gap-2">
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          className="flex-row items-center justify-between p-3.5 rounded-xl border"
          style={{
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          }}
        >
          <View className="flex-row items-center flex-1 mr-2">
            <Skeleton width={20} height={20} borderRadius={6} className="mr-3" />
            <View className="flex-1 gap-1.5">
              <Skeleton width="80%" height={15} borderRadius={4} />
              <Skeleton width="50%" height={11} borderRadius={4} />
            </View>
          </View>
          <Skeleton width={48} height={22} borderRadius={6} />
        </View>
      ))}
    </View>
  );
}

export function DailyBriefingSkeleton() {
  return (
    <View className="gap-2 py-2">
      <Skeleton width="92%" height={14} borderRadius={4} />
      <Skeleton width="85%" height={14} borderRadius={4} />
      <Skeleton width="60%" height={14} borderRadius={4} />
    </View>
  );
}
