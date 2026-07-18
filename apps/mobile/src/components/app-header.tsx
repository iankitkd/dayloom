import { View, Pressable } from "react-native";
import { useNavigation } from "expo-router";
import { ThemedText, ThemedTextProps } from "./themed-text";
import { useTheme } from "@/hooks/use-theme";
import { ThemedView } from "./themed-view";
import { ProfileButton } from "./profile-button";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Button } from "./ui/button";

interface AppHeaderProps {
  title: string;
  titleAllign?: "center" | "left";
  titleType?: ThemedTextProps["type"];
  showBack?: boolean;
  showProfile?: boolean;
  showBorder?: boolean;
  right?: React.ReactNode;
}

export function AppHeader({
  title,
  titleAllign = "left",
  titleType = "subtitle",
  showBack = false,
  showProfile = false,
  showBorder = false,
  right,
}: AppHeaderProps) {
  const navigation = useNavigation();
  const theme = useTheme();

  return (
    <ThemedView
      style={{
        height: 56,
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        borderBottomColor: theme.border,
        borderBottomWidth: showBorder ? 1 : 0,
      }}
    >
      {showBack && (
        <Button
          variant="secondary"
          size="sm"
          className={`${showBack && titleAllign === "center" ? "absolute ml-3" : "mr-3"} z-10`}
          leftIcon={
            <MaterialDesignIcons name="chevron-left" size={24} color={theme.text} />
          }
          onPress={() => navigation.goBack()}
        />
      )}

      <View style={{ flex: 1 }}>
        <ThemedText type={titleType} className={titleAllign === "center" ? "text-center" : "text-left"}>
          {title}
        </ThemedText>
      </View>

      <View style={{ position: (!showProfile && titleAllign === "center") ? "absolute" : "relative", right: 12, zIndex: 10 }}>
        {right}
      </View>

      {showProfile && <ProfileButton />}
    </ThemedView>
  );
}