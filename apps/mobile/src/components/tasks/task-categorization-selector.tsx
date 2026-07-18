import React from "react";
import { View, Pressable, ScrollView } from "react-native";
import { Card, CardContent } from "../ui/card";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Category, Tag } from "@/api/tasks";

interface TaskCategorizationSelectorProps {
  categoryId: string;
  setCategoryId: (id: string) => void;
  categories: Category[];
  onOpenAddCategory: () => void;
  tags: Tag[];
  selectedTagIds: string[];
  toggleTag: (tagId: string) => void;
  onOpenAddTag: () => void;
}

export function TaskCategorizationSelector({
  categoryId,
  setCategoryId,
  categories,
  onOpenAddCategory,
  tags,
  selectedTagIds,
  toggleTag,
  onOpenAddTag,
}: TaskCategorizationSelectorProps) {
  const theme = useTheme();

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-4">
        {/* Categories Section */}
        <View>
          <View className="flex-row justify-between items-center mb-2.5">
            <ThemedText
              type="label"
              themeColor="textSecondary"
              className="text-xs tracking-wider"
            >
              Category
            </ThemedText>
            <Pressable
              onPress={onOpenAddCategory}
              className="active:opacity-75"
            >
              <ThemedText
                type="smallBold"
                themeColor="primary"
                style={{ fontSize: 12 }}
              >
                + New
              </ThemedText>
            </Pressable>
          </View>

          {/* Scrolling category pills list */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
          >
            <Pressable
              onPress={() => setCategoryId("")}
              className="px-3.5 py-2 rounded-xl border flex-row items-center active:opacity-80"
              style={{
                backgroundColor: categoryId === "" ? theme.primarySoft : theme.backgroundElement,
                borderColor: categoryId === "" ? theme.primary : theme.border,
                borderWidth: 1.5,
              }}
            >
              <ThemedText
                type="smallBold"
                style={{ color: categoryId === "" ? theme.primary : theme.text }}
              >
                No Category
              </ThemedText>
            </Pressable>

            {categories.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
                  className="px-3.5 py-2 rounded-xl border flex-row items-center active:opacity-80"
                  style={{
                    backgroundColor: active ? theme.primarySoft : theme.backgroundElement,
                    borderColor: active ? theme.primary : theme.border,
                    borderWidth: 1.5,
                  }}
                >
                  <View
                    className="w-2.5 h-2.5 rounded-full mr-2"
                    style={{ backgroundColor: cat.color || theme.primary }}
                  />
                  <ThemedText
                    type="smallBold"
                    style={{ color: active ? theme.primary : theme.text }}
                  >
                    {cat.name}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Separator line between categories and tags */}
        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 2 }} />

        {/* Tags Section */}
        <View>
          <View className="flex-row justify-between items-center mb-2.5">
            <ThemedText
              type="label"
              themeColor="textSecondary"
              className="text-xs tracking-wider"
            >
              Tags
            </ThemedText>
            <Pressable
              onPress={onOpenAddTag}
              className="active:opacity-75"
            >
              <ThemedText
                type="smallBold"
                themeColor="primary"
                style={{ fontSize: 12 }}
              >
                + New
              </ThemedText>
            </Pressable>
          </View>

          {/* Tag Pills Choice */}
          <View className="flex-row flex-wrap gap-2">
            {tags.map((tag) => {
              const selected = selectedTagIds.includes(tag.id);
              return (
                <Pressable
                  key={tag.id}
                  onPress={() => toggleTag(tag.id)}
                  className="px-3 py-1.5 rounded-xl border flex-row items-center active:opacity-80"
                  style={{
                    backgroundColor: selected ? theme.primarySoft : theme.backgroundElement,
                    borderColor: selected ? theme.primary : theme.border,
                    borderWidth: 1.2,
                  }}
                >
                  <MaterialDesignIcons
                    name="pound"
                    size={13}
                    color={selected ? theme.primary : theme.textSecondary}
                    style={{ marginRight: 2 }}
                  />
                  <ThemedText
                    type="small"
                    style={{
                      color: selected ? theme.primary : theme.textSecondary,
                      fontWeight: selected ? "bold" : "normal",
                      fontSize: 12,
                    }}
                  >
                    {tag.name}
                  </ThemedText>
                </Pressable>
              );
            })}
            {tags.length === 0 && (
              <ThemedText
                type="small"
                themeColor="textSecondary"
                className="italic text-xs py-1"
              >
                No tags created yet.
              </ThemedText>
            )}
          </View>
        </View>
      </CardContent>
    </Card>
  );
}
