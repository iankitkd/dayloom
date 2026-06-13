import { ScrollView, Image, useColorScheme, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const { user, logout } = useAuthStore();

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
              className="w-[90px] h-[90px] rounded-full border-2 mb-4"
              style={{ borderColor: theme.primary }}
            />
          ) : (
            <ThemedView background="primarySoft" className="w-[90px] h-[90px] rounded-full justify-center items-center mb-4">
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

        {/* Preferences Section */}
        <ThemedText type="sectionTitle" themeColor="text" className="mt-4 mb-3">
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
