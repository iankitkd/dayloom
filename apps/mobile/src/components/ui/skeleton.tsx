import React, { useEffect, useRef } from "react";
import { Animated, ViewProps, StyleProp, ViewStyle } from "react-native";
import { useTheme } from "@/hooks/use-theme";

export interface SkeletonProps extends ViewProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

export function Skeleton({
  width,
  height,
  borderRadius = 8,
  style,
  className,
  ...props
}: SkeletonProps) {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.75,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height: height as any,
          borderRadius,
          backgroundColor: theme.border,
          opacity,
        },
        style,
      ]}
      className={className}
      {...props}
    />
  );
}
