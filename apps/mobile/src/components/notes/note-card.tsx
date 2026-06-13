import { Pressable, View } from "react-native";
import { ThemedText } from "../themed-text";
import { Card, CardContent } from "../ui/card";
import { Note } from "@/api/notes";
import { formatDate } from "@/utils";

interface NoteCardProps {
  note: Note;
  onPress: () => void;
}

export function NoteCard({ note, onPress }: NoteCardProps) {
  const date = formatDate(note.createdAt);

  const getNotePreviewText = (n: Note) => {
    if (n.summary) return n.summary;
    if (!n.content) return "";

    try {
      const blocks = typeof n.content === "string" ? JSON.parse(n.content) : n.content;
      if (Array.isArray(blocks)) {
        return blocks
          .map((b: any) => b.content || "")
          .filter(Boolean)
          .join(" ");
      }
    } catch (e) {
      // ignore
    }
    return typeof n.content === "string" ? n.content : "";
  };

  return (
    <Pressable onPress={onPress} className="mb-3">
      <Card variant={note.similarity !== undefined ? "selected" : "default"}>
        <CardContent className="p-4">
          <View className="flex-row justify-between items-center">
            <ThemedText type="sectionTitle" themeColor="text" numberOfLines={1} className="flex-1 font-bold">
              {note.title}
            </ThemedText>
          </View>

          <ThemedText type="small" themeColor="textSecondary" className="mt-0.5 mb-2 text-xs">
            {date}
            {note.similarity !== undefined && ` • Match: ${Math.round(note.similarity * 100)}%`}
          </ThemedText>

          <ThemedText type="default" themeColor="textSecondary" numberOfLines={3} className="text-sm leading-5">
            {getNotePreviewText(note)}
          </ThemedText>
        </CardContent>
      </Card>
    </Pressable>
  );
}
