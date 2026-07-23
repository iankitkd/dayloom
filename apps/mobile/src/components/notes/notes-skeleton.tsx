import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { useTheme } from "@/hooks/use-theme";

export function NoteCardSkeleton() {
  const theme = useTheme();

  return (
    <View
      className="p-4 mb-3 rounded-2xl border"
      style={{
        backgroundColor: theme.backgroundElement,
        borderColor: theme.border,
      }}
    >
      <View className="flex-row justify-between items-center mb-2">
        <Skeleton width="65%" height={18} borderRadius={4} />
      </View>
      <Skeleton width="30%" height={12} borderRadius={4} className="mb-3" />
      <View className="gap-1.5">
        <Skeleton width="100%" height={13} borderRadius={4} />
        <Skeleton width="90%" height={13} borderRadius={4} />
        <Skeleton width="60%" height={13} borderRadius={4} />
      </View>
    </View>
  );
}

export function NotesListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <View className="px-4 pt-4 pb-20">
      {Array.from({ length: count }).map((_, index) => (
        <NoteCardSkeleton key={index} />
      ))}
    </View>
  );
}
