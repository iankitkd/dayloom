import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import { Fonts } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  onPress?: () => void;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  className?: string;
  children?: React.ReactNode;
}

export function Button({
  onPress,
  label,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  className,
  children,
}: ButtonProps) {
  const theme = useTheme();

  // Determine background and border colors dynamically from active theme
  let backgroundColor: string = "transparent";
  let borderColor: string = "transparent";
  let textColor: string = theme.text;
  let borderWidth = 0;

  switch (variant) {
    case "primary":
      backgroundColor = theme.primary;
      textColor = theme.background; // high contrast against primary
      break;
    case "secondary":
      backgroundColor = theme.backgroundElement;
      borderColor = theme.border;
      borderWidth = 1;
      textColor = theme.text;
      break;
    case "accent":
      backgroundColor = theme.accent;
      textColor = theme.background; // high contrast against accent
      break;
    case "outline":
      backgroundColor = "transparent";
      borderColor = theme.primary;
      borderWidth = 1.5;
      textColor = theme.primary;
      break;
    case "ghost":
      backgroundColor = "transparent";
      textColor = theme.textSecondary;
      break;
  }

  const [pressed, setPressed] = React.useState(false);

  const isIconButton = !(label || children) && !!(leftIcon || rightIcon);
  const buttonHeight = size === "sm" ? 38 : size === "md" ? 48 : 56;

  const handlePress = () => {
    if (!disabled && !loading && onPress) {
      onPress();
    }
  };

  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={handlePress}
      disabled={disabled || loading}
      className={className}
      style={[
        styles.base,
        styles[size],
        {
          backgroundColor,
          borderColor,
          borderWidth,
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1.0,
          transform: [{ scale: pressed && !disabled && !loading ? 0.98 : 1 }],
        },
        isIconButton ? { width: buttonHeight, paddingHorizontal: 0 } : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.contentContainer}>
          {leftIcon &&
            <View style={!isIconButton ? styles.leftIconContainer : undefined}>{leftIcon}</View>
          }

          {children || label ? (
            <Text
              style={[
                styles.textBase,
                styles[`text_${size}` as keyof typeof styles] as TextStyle,
                { color: textColor },
                textStyle,
              ]}
            >
              {label || children}
            </Text>
          ) : null}

          {rightIcon && (
            <View style={!isIconButton ? styles.rightIconContainer : undefined}>{rightIcon}</View>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sm: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  md: {
    height: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  lg: {
    height: 56,
    paddingHorizontal: 28,
    borderRadius: 16,
  },
  textBase: {
    fontFamily: Fonts.sans,
    fontWeight: "600",
    textAlign: "center",
  },
  text_sm: {
    fontSize: 14,
    lineHeight: 18,
  },
  text_md: {
    fontSize: 16,
    lineHeight: 20,
  },
  text_lg: {
    fontSize: 18,
    lineHeight: 22,
  },
  leftIconContainer: {
    marginRight: 8,
  },
  rightIconContainer: {
    marginLeft: 8,
  },
});
