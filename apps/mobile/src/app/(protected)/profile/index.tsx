import React, { useState } from "react";
import { ScrollView, Image, useColorScheme, View, Alert } from "react-native";
import { useRouter } from "expo-router";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

import { useAuthStore } from "@/store/auth.store";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import { useConnectGoogle, useDisconnectGoogle } from "@/api/calendar";
import { authApi } from "@/api/auth";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const { user, logout } = useAuthStore();

  const [isConnecting, setIsConnecting] = useState(false);
  const connectMutation = useConnectGoogle();
  const disconnectMutation = useDisconnectGoogle();

  const isGoogleConnected = !!user?.googleAccessToken;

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
      await connectMutation.mutateAsync({ serverAuthCode });

      const updatedUser = await authApi.getMe();
      useAuthStore.setState({ user: updatedUser });

      Alert.alert("Connected", "Your Google Calendar has been synchronized.");
    } catch (err: any) {
      if (err.message && err.message.includes("SIGN_IN_CANCELLED")) return;
      console.error("Connect Google Calendar error:", err);
      Alert.alert("Connection Failed", err.message || "Failed to link Google Calendar.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectGoogle = () => {
    Alert.alert(
      "Disconnect Google Calendar",
      "Are you sure you want to stop syncing with Google Calendar?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Disconnect",
          style: "destructive",
          onPress: async () => {
            try {
              await disconnectMutation.mutateAsync();
              await GoogleSignin.signOut();

              const updatedUser = await authApi.getMe();
              useAuthStore.setState({ user: updatedUser });

              Alert.alert("Disconnected", "Google Calendar synchronization stopped.");
            } catch (err: any) {
              console.error("Disconnect Google Calendar error:", err);
              Alert.alert("Error", "Failed to disconnect Google Calendar.");
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <ThemedView className="flex-1">
      {/* Header bar */}
      <AppHeader title="Profile" showProfile={false} showBack={true} titleAllign="center" />

      <ScrollView contentContainerStyle={{ padding: 20 }} className="flex-1">
        {/* User Card */}
        <ThemedView className="items-center justify-center my-6">
          {user?.avatarUrl ? (
            <Image
              source={{ uri: user.avatarUrl }}
              className="w-22.5 h-22.5 rounded-full border-2 mb-4"
              style={{ borderColor: theme.primary }}
            />
          ) : (
            <ThemedView background="primarySoft" className="w-22.5 h-22.5 rounded-full justify-center items-center mb-4">
              <ThemedText type="subtitle" themeColor="primary" className="text-4xl font-bold">
                {(user?.email?.[0] || "U").toUpperCase()}
              </ThemedText>
            </ThemedView>
          )}

          <ThemedText type="sectionTitle" themeColor="text" className="font-bold">
            {user?.firstName} {user?.lastName}
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" className="font-bold">
            {user?.email}
          </ThemedText>
          {/* <ThemedText type="small" themeColor="textSecondary" className="mt-1">
            Account Role: {user?.role || "USER"}
          </ThemedText> */}
        </ThemedView>

        {/* Integrations Section */}
        <ThemedText type="sectionTitle" themeColor="text" className="mt-4 mb-3">
          Integrations
        </ThemedText>

        <Card className="w-full">
          <CardContent className="p-4">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center flex-1 mr-2">
                <MaterialDesignIcons name="google" size={20} color="#3b82f6" className="mr-3" />
                <View className="flex-1">
                  <ThemedText type="default" themeColor="text" className="font-semibold">
                    Google Calendar
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {isGoogleConnected ? "Connected & Syncing" : "Not connected"}
                  </ThemedText>
                </View>
              </View>

              {isGoogleConnected ? (
                <Button
                  variant="outline"
                  size="sm"
                  label="Disconnect"
                  onPress={handleDisconnectGoogle}
                  loading={disconnectMutation.isPending}
                  style={{ borderColor: "#ef4444" }}
                  textStyle={{ color: "#ef4444" }}
                />
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  label="Connect"
                  onPress={handleConnectGoogle}
                  loading={isConnecting || connectMutation.isPending}
                />
              )}
            </View>
          </CardContent>
        </Card>

        {/* Preferences Section */}
        <ThemedText type="sectionTitle" themeColor="text" className="mt-6 mb-3">
          Preferences
        </ThemedText>

        <Card className="w-full">
          <CardContent className="p-4">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <MaterialDesignIcons name="palette-outline" size={20} color={theme.text} className="mr-3" />
                <ThemedText type="default" themeColor="text">Theme Mode</ThemedText>
              </View>
              <ThemedText type="default" themeColor="textSecondary" className="capitalize">
                {colorScheme || "Light"}
              </ThemedText>
            </View>

            <View
              className="flex-row justify-between items-center mt-4 pt-4 border-t"
              style={{ borderTopColor: theme.border }}
            >
              <View className="flex-row items-center">
                <MaterialDesignIcons name="shield-check-outline" size={20} color={theme.text} className="mr-3" />
                <ThemedText type="default" themeColor="text">Security Session</ThemedText>
              </View>
              <ThemedText type="default" themeColor="textSecondary">Active</ThemedText>
            </View>
          </CardContent>
        </Card>

        {/* App Version Info */}
        {/* <Card className="w-full mt-4">
          <CardContent className="p-4">
            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <MaterialDesignIcons name="information-circle-outline" size={20} color={theme.text} className="mr-3" />
                <ThemedText type="default" themeColor="text">App Version</ThemedText>
              </View>
              <ThemedText type="default" themeColor="textSecondary">v1.0.0 (MVP)</ThemedText>
            </View>
          </CardContent>
        </Card> */}

        {/* Action Button */}
        <Button
          variant="secondary"
          size="lg"
          label="Log Out"
          className="mt-10 w-full"
          leftIcon={<MaterialDesignIcons name="logout" size={20} color="#FFFFFF" />}
          onPress={handleLogout}
        />
      </ScrollView>
    </ThemedView>
  );
}
