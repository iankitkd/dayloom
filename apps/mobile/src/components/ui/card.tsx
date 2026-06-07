import React from "react";
import { StyleProp, StyleSheet, Text, TextStyle, View, ViewProps, ViewStyle, TextProps } from "react-native";

import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type CardVariant = "default" | "outlined" | "elevated" | "selected";

export interface CardProps extends ViewProps {
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function Card({
  variant = "default",
  style,
  className,
  children,
  ...props
}: CardProps) {
  const theme = useTheme();

  let backgroundColor: string = theme.backgroundElement;
  let borderColor: string = "transparent";
  let borderWidth = 0;
  let shadowStyle: ViewStyle = {};

  switch (variant) {
    case "default":
      backgroundColor = theme.backgroundElement;
      borderColor = theme.border;
      borderWidth = 1;
      break;
    case "outlined":
      backgroundColor = "transparent";
      borderColor = theme.border;
      borderWidth = 1.5;
      break;
    case "elevated":
      backgroundColor = theme.backgroundElement;
      shadowStyle = {
        shadowColor: theme.text,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: theme.text === "#F3F4F6" ? 0.2 : 0.06,
        shadowRadius: 12,
        elevation: 3,
      };
      break;
    case "selected":
      backgroundColor = theme.backgroundSelected;
      borderColor = theme.primary;
      borderWidth = 1.5;
      break;
  }

  return (
    <View
      className={className}
      style={[
        styles.card,
        { backgroundColor, borderColor, borderWidth },
        shadowStyle,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

export interface CardHeaderProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function CardHeader({ style, className, children, ...props }: CardHeaderProps) {
  return (
    <View className={className} style={[styles.header, style]} {...props}>
      {children}
    </View>
  );
}

export interface CardTitleProps extends TextProps {
  style?: StyleProp<TextStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function CardTitle({ style, className, children, ...props }: CardTitleProps) {
  const theme = useTheme();
  return (
    <Text
      className={className}
      style={[styles.title, { color: theme.text }, style]}
      {...props}
    >
      {children}
    </Text>
  );
}

export interface CardDescriptionProps extends TextProps {
  style?: StyleProp<TextStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function CardDescription({
  style,
  className,
  children,
  ...props
}: CardDescriptionProps) {
  const theme = useTheme();
  return (
    <Text
      className={className}
      style={[styles.description, { color: theme.textSecondary }, style]}
      {...props}
    >
      {children}
    </Text>
  );
}

export interface CardContentProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function CardContent({ style, className, children, ...props }: CardContentProps) {
  return (
    <View className={className} style={[styles.content, style]} {...props}>
      {children}
    </View>
  );
}

export interface CardFooterProps extends ViewProps {
  style?: StyleProp<ViewStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function CardFooter({ style, className, children, ...props }: CardFooterProps) {
  return (
    <View className={className} style={[styles.footer, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  description: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    fontWeight: "500",
    marginTop: 4,
    lineHeight: 18,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
});
