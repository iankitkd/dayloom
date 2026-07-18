import React, { useState, useEffect } from "react";
import { Modal, View, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { ThemedText } from "../themed-text";
import { TextInput } from "../ui/text-input";
import { Button } from "../ui/button";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PREDEFINED_CATEGORY_COLORS } from "@/constants/tasks";

interface CreateCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, color: string) => void;
}

export function CreateCategoryModal({
  visible,
  onClose,
  onCreate,
}: CreateCategoryModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PREDEFINED_CATEGORY_COLORS[0]);

  // Reset states when modal is shown/hidden
  useEffect(() => {
    if (visible) {
      setName("");
      setColor(PREDEFINED_CATEGORY_COLORS[0]);
    }
  }, [visible]);

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), color);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.backdrop}>
          <Pressable style={styles.dismissArea} onPress={onClose} />

          <View
            className="rounded-t-3xl border-t shadow-2xl w-full"
            style={{
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              paddingBottom: Math.max(insets.bottom, 24),
            }}
          >
            {/* Top Notch Indicator */}
            <View className="items-center py-2.5">
              <View
                className="w-10 h-1 rounded-full"
                style={{ backgroundColor: theme.border }}
              />
            </View>

            {/* Header */}
            <View
              className="flex-row justify-between items-center px-5 pb-4 border-b"
              style={{ borderBottomColor: theme.border }}
            >
              <ThemedText type="sectionTitle" themeColor="text" className="font-bold text-lg">
                New Category
              </ThemedText>
              <Pressable onPress={onClose} className="p-1 active:opacity-75">
                <MaterialDesignIcons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            {/* Content */}
            <View className="p-5 gap-5">
              <TextInput
                label="Category Name"
                placeholder="e.g. Work, Personal, Fitness..."
                value={name}
                onChangeText={setName}
                containerStyle={{ marginBottom: 0 }}
              />

              {/* Colors Grid */}
              <View>
                <ThemedText
                  type="label"
                  themeColor="textSecondary"
                  className="mb-2 text-xs tracking-wider"
                >
                  Select Theme Color
                </ThemedText>
                <View className="flex-row gap-3 justify-center py-2">
                  {PREDEFINED_CATEGORY_COLORS.map((col) => (
                    <Pressable
                      key={col}
                      onPress={() => setColor(col)}
                      className="w-10 h-10 rounded-full items-center justify-center active:opacity-75 border"
                      style={{
                        backgroundColor: col,
                        borderColor: color === col ? theme.text : "transparent",
                        borderWidth: color === col ? 2 : 0,
                      }}
                    >
                      {color === col && (
                        <MaterialDesignIcons name="check" size={20} color="#FFFFFF" />
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Actions */}
              <View className="flex-row gap-3 mt-2">
                <Button
                  variant="secondary"
                  label="Cancel"
                  onPress={onClose}
                  className="flex-1 rounded-xl"
                />
                <Button
                  variant="primary"
                  label="Create"
                  onPress={handleCreate}
                  disabled={!name.trim()}
                  className="flex-1 rounded-xl"
                  style={{ backgroundColor: theme.primary }}
                />
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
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
});
