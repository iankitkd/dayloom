import React, { useState, useEffect, ComponentProps, useRef } from "react";
import {
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  View,
  ColorValue,
  Keyboard,
} from "react-native";
import { useLocalSearchParams, useRouter, useNavigation } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Card, CardContent } from "@/components/ui/card";
import {
  useNote,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
} from "@/api/notes";
import { BlockRenderer, Block } from "@/components/notes/block-renderer";
import { FontAwesomeFreeSolid } from '@react-native-vector-icons/fontawesome-free-solid';
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { KeyboardStickyView, useKeyboardHandler } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "@/components/ui/button";

type ToolBarActionType = "add" | "up" | "down" | "delete";

interface ToolBarItemProps {
  id: Block['type'] | ToolBarActionType;
  iconName: ComponentProps<typeof FontAwesomeFreeSolid>['name'];
  background?: ColorValue;
  color?: ColorValue;
  onPress?: () => void;
}

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const theme = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([
    { id: 'default-1', type: 'paragraph', content: '' }
  ]);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [activeBlock, setActiveBlock] = useState<Block | null>(null);

  // Load Note Query
  const { data: note, isLoading: noteLoading } = useNote(id);

  // Mutations
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const deleteMutation = useDeleteNote();

  const loading = noteLoading || deleteMutation.isPending;
  const saving = createMutation.isPending || updateMutation.isPending;

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const viewRef = useRef<ScrollView>(null);

  const [focusTrigger, setFocusTrigger] = useState(0);
  const isKeyboardOpenRef = useRef(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      isKeyboardOpenRef.current = true;
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      isKeyboardOpenRef.current = false;
    });
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const triggerFocus = () => {
    if (isKeyboardOpenRef.current) {
      setFocusTrigger(prev => prev + 1);
    }
  };

  const scrollToBottom = () => {
    viewRef.current?.scrollToEnd({ animated: true });
  };

  useKeyboardHandler({
    onEnd: (e) => {
      'worklet';
      scheduleOnRN(setKeyboardHeight, e.height);
      scheduleOnRN(scrollToBottom);
    },
  });


  // Sync loaded note content into local state
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setSummary(note.summary);
      if (note.content) {
        try {
          const parsed = typeof note.content === "string" ? JSON.parse(note.content) : note.content;
          if (Array.isArray(parsed) && parsed.length > 0) {
            setBlocks(parsed);
          } else {
            setBlocks([{ id: 'default-1', type: 'paragraph', content: String(note.content) }]);
          }
        } catch (e) {
          setBlocks([{ id: 'default-1', type: 'paragraph', content: String(note.content) }]);
        }
      } else {
        setBlocks([{ id: 'default-1', type: 'paragraph', content: '' }]);
      }
    }
  }, [note]);

  useEffect(() => {
    if (isNew) {
      setFocusTrigger(prev => prev + 1);
    }
  }, [isNew]);


  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      router.replace("/notes" as any);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Validation Error", "Title cannot be empty.");
      return;
    }

    try {
      if (isNew) {
        await createMutation.mutateAsync({ title, content: blocks });
      } else {
        const updated = await updateMutation.mutateAsync({ id, title, content: blocks });
        setSummary(updated.summary);
      }
      handleBack();
    } catch (err) {
      console.error("Save note error:", err);
      Alert.alert("Error", "Could not save the note.");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Note",
      "Are you sure you want to delete this note permanently?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync(id);
              handleBack();
            } catch (err) {
              console.error("Delete note error:", err);
              Alert.alert("Error", "Could not delete note.");
            }
          },
        },
      ]
    );
  };

  // Block management helper functions
  const updateBlockContent = (blockId: string, text: string) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, content: text } : b));
  };

  const toggleChecklist = (blockId: string) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, checked: !b.checked } : b));
    triggerFocus();
  };

  const addBlock = (afterBlock: Block | null) => {
    const newBlock: Block = {
      id: `block-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
      type: activeBlock ? activeBlock?.type : "paragraph",
      content: '',
    };

    if (!afterBlock) {
      setBlocks(prev => [...prev, newBlock]);
    } else {
      setBlocks(prev => {
        const idx = prev.findIndex(b => b.id === afterBlock.id);
        if (idx === -1) return [...prev, newBlock];
        const next = [...prev];
        next.splice(idx + 1, 0, newBlock);
        return next;
      });
    }
    setActiveBlock(newBlock);
    setFocusTrigger(prev => prev + 1);
    setTimeout(() => scrollToBottom(), 100);
  };

  const deleteBlock = (block: Block | null) => {
    if (!block) return;

    setBlocks(prev => {
      if (prev.length <= 1) {
        return [{ id: 'default-1', type: 'paragraph', content: '' }];
      }
      const idx = prev.findIndex(b => b.id === block.id);
      const next = prev.filter(b => b.id !== block.id);
      const nextActiveIdx = idx === 0 ? 0 : idx - 1;
      setActiveBlock(next[nextActiveIdx] || null);
      return next;
    });
    triggerFocus();
  };

  const moveBlock = (block: Block | null, direction: 'up' | 'down') => {
    if (!block) return;
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === block.id);
      if (idx === -1) return prev;
      if (direction === 'up' && idx === 0) return prev;
      if (direction === 'down' && idx === prev.length - 1) return prev;

      const next = [...prev];
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      const temp = next[idx];
      next[idx] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
    triggerFocus();
  };

  const changeBlockType = (block: Block | null, type: Block['type']) => {
    if (!block) return;
    setBlocks(prev => prev.map(b => b.id === block?.id ? { ...b, type } : b));
    if (block?.id === activeBlock?.id) {
      setActiveBlock({ ...block, type });
      triggerFocus();
    }
  };

  const getNumberedIndex = (index: number) => {
    let count = 1;
    for (let i = index - 1; i >= 0; i--) {
      if (blocks[i].type === 'numbered_list') {
        count++;
      } else {
        break;
      }
    }
    return count;
  };

  const getActiveTypeBg = (type: Block['type']) => {
    return activeBlock?.type === type ? theme.primarySoft : 'transparent';
  };

  const getActiveTypeColor = (type: Block['type']) => {
    return activeBlock?.type === type ? "primary" : "text";
  };

  const getActiveIconColor = (type: Block['type']) => {
    return activeBlock?.type === type ? theme.primary : theme.text;
  };


  const toolbarActionItems: ToolBarItemProps[] = [
    { id: 'add', iconName: 'add', color: theme.primary, onPress: () => addBlock(activeBlock) },
    { id: 'up', iconName: 'arrow-up', color: theme.textSecondary, onPress: () => moveBlock(activeBlock, 'up') },
    { id: 'down', iconName: 'arrow-down', color: theme.textSecondary, onPress: () => moveBlock(activeBlock, 'down') },
    { id: 'delete', iconName: 'trash', color: theme.textSecondary, onPress: () => deleteBlock(activeBlock) },
  ];

  const toolbarItems: ToolBarItemProps[] = [
    { id: 'paragraph', iconName: 'paragraph' },
    { id: 'heading', iconName: 'heading' },
    { id: 'checklist', iconName: 'list-check' },
    { id: 'quote', iconName: 'quote-left' },
    { id: 'divider', iconName: 'minus' },
    { id: 'code', iconName: 'code' },
    { id: 'bullet_list', iconName: 'list' },
    { id: 'numbered_list', iconName: 'list-ol' },
  ];

  const ToolBarItem = ({
    id,
    iconName,
    background = getActiveTypeColor(id as Block["type"]),
    color = getActiveIconColor(id as Block["type"]),
    onPress = (() => changeBlockType(activeBlock, id as Block["type"])),
  }: ToolBarItemProps) => {
    return (
      <Pressable className="px-3 mr-1 rounded" style={{ backgroundColor: background }} onPress={onPress}>
        <FontAwesomeFreeSolid name={iconName} size={20} color={color} />
      </Pressable>
    )
  }

  if (loading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      {/* Sub Header */}
      <AppHeader
        title={isNew ? "New Note" : "Edit Note"}
        titleAllign="center"
        titleType="smallBold"
        showBack={true}
        showBorder={true}
        right={
          <View className="flex-row items-center">
            {!isNew && (
              <Button
                variant="secondary"
                size="sm"
                className="mr-3"
                leftIcon={<MaterialDesignIcons name="delete-outline" size={20} color="#EF4444" />}
                onPress={handleDelete}
              />
            )}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                saving ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <MaterialDesignIcons name="check" size={22} color={theme.primary} />
                )
              }
              onPress={handleSave}
              disabled={saving}
            />
          </View>
        }
      />

      {/* Editor Workspace */}
      <ScrollView ref={viewRef} className="flex-1 px-5 pt-4" contentContainerStyle={{ paddingBottom: keyboardHeight + 4 }} keyboardShouldPersistTaps="handled">
        {/* AI Summary Card (Collapsible) */}
        {summary && (
          <Card variant="elevated" className="mb-4" style={{ backgroundColor: theme.primarySoft }}>
            <Pressable onPress={() => setIsSummaryExpanded(!isSummaryExpanded)} className="p-3.5 flex-row justify-between items-center bg-transparent">
              <View className="flex-row items-center bg-transparent">
                <MaterialDesignIcons name="shimmer" size={16} color={theme.primary} className="mr-1.5" />
                <ThemedText type="smallBold" themeColor="primary" numberOfLines={1}>AI Summary</ThemedText>
              </View>
              <MaterialDesignIcons
                name={isSummaryExpanded ? "chevron-up" : "chevron-down"}
                size={16}
                color={theme.primary}
              />
            </Pressable>
            {isSummaryExpanded && (
              <CardContent className="px-3.5 pb-3.5 pt-0 bg-transparent">
                <ThemedText type="small" themeColor="text" className="leading-5">
                  {summary}
                </ThemedText>
              </CardContent>
            )}
          </Card>
        )}

        <TextInput
          style={{ color: theme.text, fontSize: 22, fontWeight: "700", marginBottom: 16, paddingVertical: 4 }}
          placeholder="Note Title..."
          placeholderTextColor={theme.textSecondary}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        {blocks.map((block, index) => (
          <BlockRenderer
            key={block.id}
            block={block}
            index={index}
            isFocused={activeBlock?.id === block.id}
            onFocus={() => setActiveBlock(block)}
            onChangeContent={(text) => updateBlockContent(block.id, text)}
            onToggleChecklist={() => toggleChecklist(block.id)}
            onDelete={() => deleteBlock(block)}
            getNumberedIndex={getNumberedIndex}
            focusTrigger={focusTrigger}
          />
        ))}
      </ScrollView>

      {/* Toolbar */}
      {activeBlock && (
        <KeyboardStickyView offset={{ opened: insets.bottom }}>

          <ThemedView
            className="flex-row items-center h-12 border-t px-2 justify-between"
            style={{ borderTopColor: theme.border, backgroundColor: theme.backgroundElement }}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingRight: 20 }} keyboardShouldPersistTaps="always">
              {toolbarActionItems.map((el) => (
                <ToolBarItem key={el.id} id={el.id} iconName={el.iconName} color={el.color} onPress={el.onPress} />
              ))}

              <ThemedView className="h-6 w-px mx-2" style={{ backgroundColor: theme.border }} />

              {toolbarItems.map((el) => (
                <ToolBarItem key={el.id} id={el.id} iconName={el.iconName} />
              ))}
            </ScrollView>
          </ThemedView>
        </KeyboardStickyView>
      )}
    </ThemedView>
  );
}