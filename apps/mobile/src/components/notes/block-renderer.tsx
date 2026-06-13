import { TextInput, Pressable, Platform } from "react-native";
import { ThemedView } from "../themed-view";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export interface Block {
  id: string;
  type: 'paragraph' | 'heading' | 'checklist' | 'quote' | 'code' | 'divider' | 'bullet_list' | 'numbered_list';
  content: string;
  checked?: boolean;
}

interface BlockRendererProps {
  block: Block;
  index: number;
  isFocused: boolean;
  onFocus: () => void;
  onChangeContent: (text: string) => void;
  onToggleChecklist?: () => void;
  onDelete?: () => void;
  getNumberedIndex: (index: number) => number;
}

export function BlockRenderer({
  block,
  index,
  isFocused,
  onFocus,
  onChangeContent,
  onToggleChecklist,
  onDelete,
  getNumberedIndex,
}: BlockRendererProps) {
  const theme = useTheme();

  // const inputRef = useRef<TextInput>(null);
  // const handleFocus = useCallback(() => {
  //   inputRef.current?.focus();
  // }, []);

  // useEffect(() => {
  //   if (isFocused) handleFocus();
  // }, [isFocused])

  let textStyle: any = {
    color: theme.text,
    fontSize: 16,
    lineHeight: 22,
    flex: 1,
    paddingVertical: 4,
  };

  if (block.type === 'heading') {
    textStyle = {
      ...textStyle,
      fontSize: 22,
      fontWeight: 'bold',
      lineHeight: 28,
    };
  } else if (block.type === 'code') {
    textStyle = {
      ...textStyle,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      fontSize: 14,
      lineHeight: 18,
    };
  }

  if (block.type === 'checklist' && block.checked) {
    textStyle = {
      ...textStyle,
      textDecorationLine: 'line-through',
      color: theme.textSecondary,
    };
  }

  const renderInput = () => (
    <TextInput
      // ref={inputRef}
      style={textStyle}
      value={block.content}
      onChangeText={onChangeContent}
      placeholder={block.type === 'heading' ? 'Heading...' : 'Type text...'}
      placeholderTextColor={theme.textSecondary}
      multiline
      autoFocus
      onFocus={onFocus}
      scrollEnabled={false}
    />
  );

  switch (block.type) {
    case 'heading':
    case 'paragraph':
      return (
        <ThemedView className="flex-row items-center mb-3">
          {renderInput()}
        </ThemedView>
      );

    case 'checklist':
      return (
        <ThemedView className="flex-row items-start mb-3">
          <Pressable onPress={onToggleChecklist} className="pt-1 mr-2">
            <MaterialDesignIcons
              name={block.checked ? "checkbox-marked" : "square-outline"}
              size={20}
              color={block.checked ? theme.primary : theme.textSecondary}
            />
          </Pressable>
          {renderInput()}
        </ThemedView>
      );

    case 'quote':
      return (
        <ThemedView
          className="flex-row items-start mb-3 border-l-4 pl-3"
          style={{ borderLeftColor: theme.primary }}
        >
          {renderInput()}
        </ThemedView>
      );

    case 'code':
      return (
        <ThemedView
          className="rounded-lg p-3 mb-3 border w-full"
          style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
        >
          {renderInput()}
        </ThemedView>
      );

    case 'divider':
      return (
        <Pressable
          onPress={onFocus}
          className="py-4 my-2 flex-row items-center w-full"
        >
          <ThemedView
            className="flex-1 h-px"
            style={{ backgroundColor: isFocused ? theme.primary : theme.border }}
          />
          {isFocused && onDelete && (
            <MaterialDesignIcons
              name={"close-circle"}
              size={18}
              color="#EF4444"
              className="ml-2"
              onPress={onDelete}
            />
          )}
        </Pressable>
      );

    case 'bullet_list':
      return (
        <ThemedView className="flex-row items-center mb-3 pl-1">
          <ThemedText type="default" themeColor="primary" className="mr-2.5 text-base font-bold">•</ThemedText>
          {renderInput()}
        </ThemedView>
      );

    case 'numbered_list':
      const numIndex = getNumberedIndex(index);
      return (
        <ThemedView className="flex-row items-center mb-3 pl-1">
          <ThemedText type="default" themeColor="primary" className="mr-2 text-base font-bold">
            {numIndex}.
          </ThemedText>
          {renderInput()}
        </ThemedView>
      );

    default:
      return null;
  }
}
