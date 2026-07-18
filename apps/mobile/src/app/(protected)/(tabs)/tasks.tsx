import React, { useState } from "react";
import { View, ScrollView, Pressable, TextInput, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useTasks, useCategories } from "@/api/tasks";
import { CollapsibleTaskList } from "@/components/tasks/collapsible-task-list";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { FilterSheet } from "@/components/tasks/filter-sheet";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Button } from "@/components/ui/button";

export default function TasksScreen() {
  const router = useRouter();
  const theme = useTheme();

  // Filters State
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [showFilters, setShowFilters] = useState(false);
  const [showCategorySheet, setShowCategorySheet] = useState(false);
  const [showPrioritySheet, setShowPrioritySheet] = useState(false);

  // Load Queries
  const { data: categories = [] } = useCategories();
  const { data: tasks = [], isLoading } = useTasks({
    search: search.trim() || undefined,
    categoryId: selectedCategory || undefined,
    priority: selectedPriority || undefined,
  });

  const todoTasks = tasks.filter((t) => t.status === "TODO" && !t.isCompleted);
  const progressTasks = tasks.filter((t) => t.status === "IN_PROGRESS" && !t.isCompleted);
  const doneTasks = tasks.filter((t) => t.status === "DONE" || t.isCompleted);

  const activeFiltersCount = (selectedCategory ? 1 : 0) + (selectedPriority ? 1 : 0) + (search ? 1 : 0);
  const hasPanelFilters = !!(selectedCategory || selectedPriority);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory(null);
    setSelectedPriority(null);
  };

  const selectedCategoryName = categories.find((c) => c.id === selectedCategory)?.name;

  const categoryFilterOptions = [
    { id: null, label: "All Categories", color: null },
    ...categories.map((cat) => ({
      id: cat.id,
      label: cat.name,
      color: cat.color,
    })),
  ];

  const priorityFilterOptions = [
    { id: null, label: "All Priorities", icon: "flag-outline", iconColor: theme.textSecondary },
    { id: "LOW", label: "Low Priority", icon: "flag", iconColor: theme.textSecondary },
    { id: "MEDIUM", label: "Medium Priority", icon: "flag", iconColor: theme.warning },
    { id: "HIGH", label: "High Priority", icon: "flag", iconColor: theme.accent },
    { id: "URGENT", label: "Urgent Priority", icon: "flag", iconColor: "#EF4444" },
  ];

  return (
    <ThemedView className="flex-1">
      {/* Search & View Controls Bar */}
      <ThemedView className="p-4 pb-2 flex-row gap-2 items-center">
        <ThemedView
          background="backgroundElement"
          className="flex-1 flex-row items-center border rounded-xl h-12 px-3"
          style={{ borderColor: theme.border }}
        >
          <MaterialDesignIcons name="magnify" size={20} color={theme.textSecondary} className="mr-1" />
          <TextInput
            style={{ color: theme.text, height: "100%", flex: 1, fontSize: 16 }}
            placeholder="Search tasks..."
            placeholderTextColor={theme.textSecondary}
            value={search}
            onChangeText={setSearch}
          />
          {search && (
            <Button
              variant="ghost"
              leftIcon={<MaterialDesignIcons name="close" size={20} color={theme.textSecondary} />}
              style={{ width: 24, height: 24 }}
              onPress={() => setSearch("")}
            />
          )}
        </ThemedView>

        <Button
          variant="secondary"
          leftIcon={
            <MaterialDesignIcons
              name="filter-variant"
              size={22}
              color={hasPanelFilters ? theme.primary : theme.textSecondary}
            />
          }
          style={{ height: 42, width: 42, borderColor: showFilters ? theme.primary : theme.border }}
          onPress={() => setShowFilters(!showFilters)}
        />

        <Button
          variant="secondary"
          leftIcon={
            <MaterialDesignIcons
              name={(viewMode === "list" ? "view-week" : "format-list-bulleted")}
              size={22}
              color={theme.primary}
            />
          }
          style={{ height: 42, width: 42 }}
          onPress={() => setViewMode(viewMode === "list" ? "kanban" : "list")}
        />
      </ThemedView>

      {/* Collapsible Filters Panel */}
      {showFilters && (
        <ThemedView
          className={`border-b py-1 px-4 flex-row gap-3 items-center justify-between`}
          style={{ borderBottomColor: theme.border }}
        >
          {/* Category Selector Button */}
          <Button
            onPress={() => setShowCategorySheet(true)}
            label={selectedCategoryName || "All Categories"}
            variant="secondary"
            size="sm"
            leftIcon={<MaterialDesignIcons name="folder-outline" size={16} color={theme.textSecondary} />}
            rightIcon={<MaterialDesignIcons name="menu-down" size={18} color={theme.textSecondary} />}
            style={{ backgroundColor: "transparent", paddingHorizontal: 8 }}
            className="flex-1"
          />

          {/* Priority Selector Button */}
          <Button
            onPress={() => setShowPrioritySheet(true)}
            label={selectedPriority ? `${selectedPriority.toUpperCase()}` : "All Priorities"}
            variant="secondary"
            size="sm"
            leftIcon={<MaterialDesignIcons name="flag-outline" size={16} color={theme.textSecondary} />}
            rightIcon={<MaterialDesignIcons name="menu-down" size={18} color={theme.textSecondary} />}
            style={{ backgroundColor: "transparent", paddingHorizontal: 8 }}
            className="flex-1"
          />

          {/* Inline Reset Button */}
          {hasPanelFilters && (
            <Button
              onPress={clearFilters}
              // label="Reset"
              variant="secondary"
              size="sm"
              leftIcon={<MaterialDesignIcons name="trash-can" size={16} color={theme.accent} />}
              style={{ backgroundColor: "transparent", paddingHorizontal: 8 }}
            />
          )}
        </ThemedView>
      )}

      {/* Main Board Workspace */}
      {
        isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : viewMode === "kanban" ? (
          <View className="flex-1 p-4">
            <KanbanBoard
              tasks={tasks}
              onTaskPress={(id) => router.push(`/tasks/${id}` as any)}
            />
          </View>
        ) : (
          /* List View Mode with Collapsible Sections */
          <ScrollView className="flex-1 px-4 pt-3" contentContainerStyle={{ paddingBottom: 80 }}>
            {tasks.length === 0 ? (
              <View className="py-20 px-4 items-center justify-center">
                <MaterialDesignIcons name="clipboard-text-outline" size={64} color={theme.textSecondary} style={{ opacity: 0.5 }} />
                <ThemedText type="subtitle" themeColor="textSecondary" className="mt-4 text-center">
                  No tasks found
                </ThemedText>
                <ThemedText type="default" themeColor="textSecondary" className="mt-2 text-center text-xs px-10 leading-4">
                  Create a new task or modify filters to get started.
                </ThemedText>
              </View>
            ) : (
              <>
                <CollapsibleTaskList
                  title="To Do"
                  tasks={todoTasks}
                  iconName="clipboard-list-outline"
                  iconColor={theme.textSecondary}
                  onTaskPress={(task) => router.push(`/tasks/${task.id}`)}
                />

                <CollapsibleTaskList
                  title="In Progress"
                  tasks={progressTasks}
                  iconName="clock-outline"
                  iconColor={theme.warning}
                  onTaskPress={(task) => router.push(`/tasks/${task.id}`)}
                />

                <CollapsibleTaskList
                  title="Completed"
                  tasks={doneTasks}
                  iconName="check-circle-outline"
                  iconColor={theme.success}
                  isCompletedSection
                  onTaskPress={(task) => router.push(`/tasks/${task.id}`)}
                />
              </>
            )}
          </ScrollView>
        )
      }

      {/* FAB button for task creation */}
      <ThemedView style={{ position: "absolute" }} className="bottom-6 right-6">
        <Button
          variant="primary"
          leftIcon={<MaterialDesignIcons name="plus" size={36} color={theme.background} />}
          onPress={() => router.push("/tasks/new")}
        />
      </ThemedView>

      {/* Filter Bottom Sheets */}
      <FilterSheet
        visible={showCategorySheet}
        onClose={() => setShowCategorySheet(false)}
        title="Filter by Category"
        options={categoryFilterOptions}
        selectedValue={selectedCategory}
        onSelect={setSelectedCategory}
      />

      <FilterSheet
        visible={showPrioritySheet}
        onClose={() => setShowPrioritySheet(false)}
        title="Filter by Priority"
        options={priorityFilterOptions}
        selectedValue={selectedPriority}
        onSelect={setSelectedPriority}
      />
    </ThemedView >
  );
}
