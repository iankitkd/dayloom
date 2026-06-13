import React, { useState, useCallback } from "react";
import {
  FlatList,
  Pressable,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Button } from "@/components/ui/button";
import { Note, useNotes } from "@/api/notes";
import { NoteCard } from "@/components/notes/note-card";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useTheme } from "@/hooks/use-theme";

export default function NotesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [isSemantic, setIsSemantic] = useState(false);

  const { data: notes = [], isLoading, refetch } = useNotes(submittedQuery, isSemantic);

  // Fetch when screen focuses or search toggles change
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleSearchSubmit = () => {
    setSubmittedQuery(searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSubmittedQuery("");
  };

  const toggleSearchMode = () => {
    const nextMode = !isSemantic;
    setIsSemantic(nextMode);
    if (searchQuery.trim().length > 0) {
      setSubmittedQuery(searchQuery);
    }
  };

  const renderNoteCard = ({ item }: { item: Note }) => (
    <NoteCard
      note={item}
      onPress={() => router.push(`/notes/${item.id}` as any)}
    />
  );

  return (
    <ThemedView className="flex-1">
      {/* Search Bar section */}
      <ThemedView className="p-4 pb-2">
        <ThemedView
          className="flex-row items-center border rounded-xl h-12 px-3"
          style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
        >
          <MaterialDesignIcons name="magnify" size={20} color={theme.textSecondary} className="mr-1" />
          <TextInput
            style={{ color: theme.text, height: "100%", flex: 1, fontSize: 16 }}
            placeholder={isSemantic ? "AI Search (e.g., books about coding)" : "Search by keyword..."}
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              if (text === "") {
                setSubmittedQuery("");
              }
            }}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={clearSearch} className="p-1 mr-1">
              <MaterialDesignIcons name="close" size={18} color={theme.textSecondary} />
            </Pressable>
          )}
          <Pressable
            onPress={toggleSearchMode}
            className="p-1.5 rounded-lg active:opacity-70"
            style={{
              backgroundColor: isSemantic ? theme.primarySoft : "transparent",
            }}
          >
            <MaterialDesignIcons
              name={isSemantic ? "creation" : "creation-outline"}
              size={18}
              color={isSemantic ? theme.primary : theme.textSecondary}
            />
          </Pressable>
        </ThemedView>
      </ThemedView>

      {/* Notes List */}
      {isLoading ? (
        <ThemedView className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={theme.primary} />
          <ThemedText type="default" themeColor="textSecondary" className="mt-3">
            Retrieving notes...
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          renderItem={renderNoteCard}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          ListEmptyComponent={
            <ThemedView className="items-center justify-center py-20 px-8">
              <MaterialDesignIcons name="text-box-multiple" size={48} color={theme.textSecondary} />
              <ThemedText type="sectionTitle" themeColor="text" className="mt-4">
                No Notes Found
              </ThemedText>
              <ThemedText type="default" themeColor="textSecondary" className="text-center mt-2 leading-5">
                {searchQuery.length > 0
                  ? "Try adjusting your search query or toggling AI Search."
                  : "Tap the button below to create a block note."}
              </ThemedText>
            </ThemedView>
          }
        />
      )}

      {/* Floating Action Panel */}
      <ThemedView style={{ position: "absolute" }} className="bottom-6 right-6">
        <Button
          variant="primary"
          size="md"
          leftIcon={<MaterialDesignIcons name="plus" size={36} color={theme.background} />}
          className="flex-1 shadow-md p-0"
          style={{ paddingHorizontal: 8 }}
          onPress={() => router.push("/notes/new" as any)}
        />
      </ThemedView>
    </ThemedView>
  );
}
