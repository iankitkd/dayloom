import { Platform, StyleSheet, Text, TextProps } from "react-native";

import { Fonts, ThemeColor } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type ThemedTextProps = TextProps & {
  type?:
  | "default"
  | "title"
  | "small"
  | "smallBold"
  | "subtitle"
  | "sectionTitle"
  | "metric"
  | "label"
  | "link"
  | "linkPrimary"
  | "code";
  themeColor?: ThemeColor;
  className?: string;
};

export function ThemedText({
  style,
  type = "default",
  themeColor = "text",
  className,
  ...props
}: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      className={className}
      allowFontScaling
      style={[
        {
          color: theme[themeColor],
        },
        styles.base,
        styles[type],
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: Fonts.sans,
  },

  default: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
  },

  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },

  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
  },

  title: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: "700",
    letterSpacing: -1,
  },

  subtitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "600",
    letterSpacing: -0.5,
  },

  sectionTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "700",
  },

  metric: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    letterSpacing: -1,
  },

  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  link: {
    fontSize: 14,
    lineHeight: 22,
    textDecorationLine: "underline",
  },

  linkPrimary: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "600",
  },

  code: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    fontWeight: Platform.select({
      ios: "500",
      android: "700",
      default: "500",
    }),
  },
});
