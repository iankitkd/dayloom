import React from "react";
import { Modal, View, Pressable, ScrollView, StyleSheet } from "react-native";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface FilterOption {
  id: string | null;
  label: string;
  color?: string | null;
  icon?: string;
  iconColor?: string;
}

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: FilterOption[];
  selectedValue: string | null;
  onSelect: (id: string | null) => void;
}

export function FilterSheet({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
}: FilterSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {/* Clickable Backdrop area to dismiss modal */}
        <Pressable style={styles.dismissArea} onPress={onClose} />

        {/* Modal Card Content Container */}
        <View
          className="rounded-t-3xl border-t shadow-2xl w-full"
          style={{
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
            paddingBottom: Math.max(insets.bottom, 16),
          }}
        >
          {/* Top Notch Indicator */}
          <View className="items-center py-2.5">
            <View
              className="w-10 h-1 rounded-full"
              style={{ backgroundColor: theme.border }}
            />
          </View>

          {/* Header Bar */}
          <View className="flex-row justify-between items-center px-5 pb-3.5 border-b" style={{ borderBottomColor: theme.border }}>
            <ThemedText type="sectionTitle" themeColor="text" className="font-bold text-lg">
              {title}
            </ThemedText>
            <Pressable onPress={onClose} className="p-1 active:opacity-75">
              <MaterialDesignIcons name="close" size={22} color={theme.textSecondary} />
            </Pressable>
          </View>

          {/* Options List Scroll */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.optionsList}
            keyboardShouldPersistTaps="handled"
          >
            {options.map((option) => {
              const isSelected = selectedValue === option.id;

              return (
                <Pressable
                  key={option.id ?? "null"}
                  onPress={() => {
                    onSelect(option.id);
                    onClose();
                  }}
                  className="flex-row items-center justify-between px-5 py-4 border-b active:opacity-70"
                  style={{
                    borderBottomColor: theme.border,
                    backgroundColor: isSelected ? theme.backgroundSelected : "transparent",
                  }}
                >
                  <View className="flex-row items-center bg-transparent">
                    {/* Optional Colored Dot (Category) */}
                    {option.color !== undefined && (
                      <View
                        className="w-3.5 h-3.5 rounded-full mr-3 border"
                        style={{
                          backgroundColor: option.color || theme.textSecondary,
                          borderColor: theme.border,
                        }}
                      />
                    )}

                    {/* Optional Icon (Priority / Action) */}
                    {option.icon && (
                      <MaterialDesignIcons
                        name={option.icon as any}
                        size={18}
                        color={option.iconColor || theme.textSecondary}
                        className="mr-3"
                      />
                    )}

                    {/* Option Text */}
                    <ThemedText
                      type={isSelected ? "smallBold" : "default"}
                      themeColor={isSelected ? "primary" : "text"}
                      className="text-base"
                    >
                      {option.label}
                    </ThemedText>
                  </View>

                  {/* Selected Indicator */}
                  {isSelected && (
                    <MaterialDesignIcons
                      name="check"
                      size={20}
                      color={theme.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  dismissArea: {
    flex: 1,
  },
  optionsList: {
    maxHeight: 320,
  },
});
