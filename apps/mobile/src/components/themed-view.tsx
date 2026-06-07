import { View, ViewProps, StyleSheet } from "react-native";

import { ThemeColor } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type ThemedViewProps = ViewProps & {
  background?: ThemeColor;
  className?: string;
};

export function ThemedView({
  style,
  background = "background",
  className,
  ...props
}: ThemedViewProps) {
  const theme = useTheme();

  return (
    <View
      className={className}
      style={[styles.base, { backgroundColor: theme[background] }, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    position: "relative",
  },
});
