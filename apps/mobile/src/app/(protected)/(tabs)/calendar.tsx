import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  ScrollView,
  Pressable,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Calendar } from "react-native-calendars";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

import { useAuthStore } from "@/store/auth.store";
import { useTheme } from "@/hooks/use-theme";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { useCalendarAgenda, useConnectGoogle } from "@/api/calendar";
import { authApi } from "@/api/auth";
import { MaterialDesignIcons } from "@react-native-vector-icons/material-design-icons";
import { CalendarAgendaSkeleton } from "@/components/calendar/calendar-skeleton";
import { Button } from "@/components/ui/button";

export default function CalendarScreen() {
  const router = useRouter();
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Calculate 3-month window surrounding the visible month for query caching
  const startDate = useMemo(() => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
      .toISOString()
      .split("T")[0];
  }, [currentMonth]);

  const endDate = useMemo(() => {
    return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 2, 0)
      .toISOString()
      .split("T")[0];
  }, [currentMonth]);

  // Load merged calendar agenda
  const { data: agenda = [], isLoading, refetch } = useCalendarAgenda(startDate, endDate);

  const connectMutation = useConnectGoogle();

  // Refetch data automatically whenever user switches to the Calendar tab
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  // Pull-to-refresh handler
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  // Filter agenda events for the selected day
  const selectedDayEvents = useMemo(() => {
    return agenda.filter((item) => item.start.startsWith(selectedDate));
  }, [agenda, selectedDate]);

  // Calculate marked dates object for Wix Calendar
  const markedDates = useMemo(() => {
    const marked: Record<string, any> = {};

    agenda.forEach((item) => {
      const dateStr = item.start.split("T")[0];
      const isGoogle = item.isGoogleEvent;
      const dotColor = isGoogle ? "#3b82f6" : (item.category?.color || theme.primary);

      if (!marked[dateStr]) {
        marked[dateStr] = { marked: true, dotColor };
      }
    });

    // Mark current selected date
    marked[selectedDate] = {
      ...(marked[selectedDate] || {}),
      selected: true,
      selectedColor: theme.primary,
      selectedTextColor: "#ffffff",
    };

    return marked;
  }, [agenda, selectedDate, theme.primary]);

  // Styling theme configuration for Wix Calendar
  const calendarTheme = useMemo(() => {
    return {
      backgroundColor: theme.backgroundElement,
      calendarBackground: theme.backgroundElement,
      textSectionTitleColor: theme.textSecondary,
      selectedDayBackgroundColor: theme.primary,
      selectedDayTextColor: "#ffffff",
      todayTextColor: theme.primary,
      dayTextColor: theme.text,
      textDisabledColor: theme.border,
      dotColor: theme.primary,
      selectedDotColor: "#ffffff",
      arrowColor: theme.primary,
      monthTextColor: theme.text,
      indicatorColor: theme.primary,
      textDayFontFamily: "System",
      textMonthFontFamily: "System",
      textDayHeaderFontFamily: "System",
      textDayFontSize: 14,
      textMonthFontSize: 16,
      textDayHeaderFontSize: 12,
    };
  }, [theme]);

  // Connect Google account flow
  const handleConnectGoogle = async () => {
    setIsConnecting(false);
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const serverAuthCode = userInfo.data?.serverAuthCode;

      if (!serverAuthCode) {
        throw new Error("Google Sign-In did not return an authorization code");
      }

      setIsConnecting(true);
      await connectMutation.mutateAsync({
        serverAuthCode,
      });

      // Refresh local user store properties and immediately refetch calendar agenda data
      const updatedUser = await authApi.getMe();
      useAuthStore.setState({ user: updatedUser });
      await refetch();

      Alert.alert("Connected", "Your Google Calendar has been synchronized.");
    } catch (err: any) {
      if (err.message && err.message.includes("SIGN_IN_CANCELLED")) return;
      console.error("Connect Google Calendar error:", err);
      Alert.alert("Connection Failed", err.message || "Failed to link Google Calendar.");
    } finally {
      setIsConnecting(false);
    }
  };

  const formatTimeString = (item: any) => {
    if (item.isAllDay) return "All Day";
    const date = new Date(item.start);
    if (isNaN(date.getTime())) return "All Day";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const isGoogleConnected = !!user?.googleAccessToken;

  return (
    <ThemedView className="flex-1" background="background">
      {/* Calendar Header grid */}
      <View className="border-b" style={{ borderBottomColor: theme.border }}>
        <Calendar
          key={theme.background}
          current={selectedDate}
          onDayPress={(day) => setSelectedDate(day.dateString)}
          onMonthChange={(month) => setCurrentMonth(new Date(month.dateString))}
          markedDates={markedDates}
          theme={calendarTheme}
          enableSwipeMonths={true}
        />
      </View>

      <ScrollView
        className="pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {/* Compact connection status banner when disconnected */}
        {!isGoogleConnected && (
          <View
            style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
            className="flex-row items-center justify-between mx-4 mt-3 p-3 border rounded-xl"
          >
            <View className="flex-row items-center flex-1 mr-3">
              <MaterialDesignIcons name="google" size={18} color="#3b82f6" />
              <ThemedText className="text-xs font-medium ml-2 flex-1" themeColor="textSecondary" numberOfLines={1}>
                Sync Google Calendar events
              </ThemedText>
            </View>
            <Button
              onPress={handleConnectGoogle}
              loading={isConnecting || connectMutation.isPending}
              variant="outline"
              size="sm"
              label="Connect"
            />
          </View>
        )}

        {/* Selected Day Agenda List */}
        <View className="px-4 mt-2">
          <ThemedText className="font-semibold text-lg mb-4">
            Schedule for {new Date(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          </ThemedText>

          {isLoading ? (
            <CalendarAgendaSkeleton />
          ) : selectedDayEvents.length === 0 ? (
            <View className="py-12 items-center justify-center">
              <MaterialDesignIcons name="calendar-blank" size={40} color={theme.border} />
              <ThemedText className="text-sm mt-3" style={{ color: theme.textSecondary }}>
                No tasks or events scheduled today.
              </ThemedText>
            </View>
          ) : (
            selectedDayEvents.map((item) => {
              const timeDisplay = formatTimeString(item);

              if (item.isGoogleEvent) {
                return (
                  <View
                    key={item.id}
                    style={{
                      backgroundColor: theme.backgroundElement,
                      borderColor: "#3b82f6",
                    }}
                    className="p-4 mb-3 rounded-xl shadow-sm border border-l-4"
                  >
                    <View className="flex-row items-center justify-between mb-1">
                      <View className="flex-row items-center">
                        <MaterialDesignIcons name="google" size={14} color="#3b82f6" />
                        <ThemedText className="text-xs font-semibold ml-1" style={{ color: "#3b82f6" }}>
                          Google Calendar Event
                        </ThemedText>
                      </View>
                      <ThemedText className="text-xs font-medium" themeColor="textSecondary">
                        {timeDisplay}
                      </ThemedText>
                    </View>
                    <ThemedText className="font-semibold text-base mb-1">{item.title}</ThemedText>
                    {item.description ? (
                      <ThemedText className="text-sm" themeColor="textSecondary">
                        {item.description}
                      </ThemedText>
                    ) : null}
                  </View>
                );
              } else {
                const categoryColor = item.category?.color || theme.primary;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/tasks/${item.id}` as any)}
                    style={{
                      backgroundColor: theme.backgroundElement,
                      borderColor: categoryColor,
                    }}
                    className="p-4 mb-3 rounded-xl shadow-sm active:opacity-80 border border-l-4"
                  >
                    <View className="flex-row items-center justify-between mb-1">
                      <View className="flex-row items-center">
                        <View
                          style={{ backgroundColor: categoryColor }}
                          className="w-2 h-2 rounded-sm"
                        />
                        <ThemedText className="text-xs font-semibold ml-1.5" style={{ color: categoryColor }}>
                          {item.category?.name || "Task"}
                        </ThemedText>
                      </View>
                      <View className="flex-row items-center">
                        {item.isCompleted ? (
                          <MaterialDesignIcons name="check-circle" size={14} color="#22c55e" className="mr-1.5" />
                        ) : null}
                      </View>
                    </View>
                    <ThemedText
                      className="font-semibold text-base mb-1"
                      style={{ textDecorationLine: item.isCompleted ? "line-through" : "none" }}
                    >
                      {item.title}
                    </ThemedText>
                    {item.description ? (
                      <ThemedText className="text-sm" themeColor="textSecondary">
                        {item.description}
                      </ThemedText>
                    ) : null}
                  </Pressable>
                );
              }
            })
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}