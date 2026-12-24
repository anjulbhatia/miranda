import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { JournalEntry } from "@miranda/shared";
import { formatLongDate, MOODS, todayKey } from "@miranda/shared";
import { FONTS } from "../theme";
import type { AppApi } from "../types";
import { journalStreak } from "../store";

const MOOD_COLORS = ["", "#C4744E", "#D9A441", "#7A8FB0", "#2F5D3E", "#8A7CA8"];
const PROMPTS = [
  "What happened today, exactly as it felt?",
  "One thing that surprised you today…",
  "What would you do differently, kindly?",
  "A small win, hiding in plain sight:",
  "What is taking up space in your head?",
];

function MoodRow(props: { value: number; onChange: (m: number) => void; api: AppApi }) {
  const { palette } = props.api;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text style={{ fontFamily: FONTS.sans, fontSize: 14, color: palette.mutedForeground }}>Mood</Text>
      {[1, 2, 3, 4, 5].map((m) => {
        const active = props.value === m;
        return (
          <Pressable
            key={m}
            accessibilityLabel={`Mood ${MOODS[m]}`}
            onPress={() => props.onChange(active ? 0 : m)}
            style={{
              width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center",
              backgroundColor: active ? MOOD_COLORS[m] : "transparent",
              borderWidth: active ? 0 : 1.5, borderColor: palette.border,
            }}
          >
            {active && <Text style={{ color: "#fff", fontSize: 13 }}>✓</Text>}
          </Pressable>
        );
      })}
      {props.value > 0 && (
        <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 14, color: MOOD_COLORS[props.value] }}>{MOODS[props.value]}</Text>
      )}
    </View>
  );
}

export function JournalScreen(props: { entries: JournalEntry[]; api: AppApi }) {
  const { palette } = props.api;
  const today = todayKey();
  const todayEntry = props.entries.find((e) => e.date === today);
  const [body, setBody] = useState<string | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [editBody, setEditBody] = useState("");
  const [editMood, setEditMood] = useState(0);

  const prompt = PROMPTS[Math.floor(Date.now() / 86400000) % PROMPTS.length];
  const past = useMemo(
    () => props.entries.filter((e) => e.date !== today && e.body.trim().length > 0).sort((a, b) => b.date.localeCompare(a.date)),
    [props.entries, today],
  );
  const streak = journalStreak(props.entries);
  const currentBody = body ?? todayEntry?.body ?? "";
  const currentMood = mood ?? todayEntry?.mood ?? 0;

  const saveToday = () => {
    props.api.upsertEntry(today, currentBody, currentMood);
    setBody(null);
    setMood(null);
  };

  const openEdit = (e: JournalEntry) => {
    setEditing(e);
    setEditBody(e.body);
    setEditMood(e.mood);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120, gap: 34 }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 26, color: palette.foreground }}>{formatLongDate(today)}</Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: palette.mutedForeground }}>
            {streak > 0 ? `${streak} day streak` : "Start today's page"}
          </Text>
        </View>

        <View style={{ gap: 16 }}>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 15, fontStyle: "italic", color: palette.mutedForeground }}>{prompt}</Text>
          <TextInput
            value={currentBody}
            onChangeText={setBody}
            placeholder="Write freely. No boxes, no rules…"
            placeholderTextColor={palette.mutedForeground}
            multiline
            style={{
              fontFamily: FONTS.sans, fontSize: 17, lineHeight: 27, color: palette.foreground,
              minHeight: 150, textAlignVertical: "top", padding: 0,
            }}
          />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MoodRow value={currentMood} onChange={setMood} api={props.api} />
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={saveToday}
              disabled={currentBody.trim().length === 0 && currentMood === 0}
              style={{
                backgroundColor: palette.primary, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 11,
                opacity: currentBody.trim().length === 0 && currentMood === 0 ? 0.45 : 1,
              }}
            >
              <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 15, color: palette.primaryForeground }}>Save entry</Text>
            </Pressable>
          </View>
        </View>

        {past.length > 0 && (
          <View style={{ gap: 26 }}>
            <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 22, color: palette.foreground }}>Previous pages</Text>
            {past.map((entry) => (
              <Pressable key={entry.id} onPress={() => openEdit(entry)} style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 18, color: palette.foreground }}>{formatLongDate(entry.date)}</Text>
                  {entry.mood > 0 && (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: `${MOOD_COLORS[entry.mood]}22`, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: MOOD_COLORS[entry.mood] }} />
                      <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 11, color: MOOD_COLORS[entry.mood] }}>{MOODS[entry.mood]}</Text>
                    </View>
                  )}
                </View>
                <Text numberOfLines={4} style={{ fontFamily: FONTS.sans, fontSize: 15, lineHeight: 24, color: palette.foreground, opacity: 0.82 }}>
                  {entry.body}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={editing !== null} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: palette.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 18, paddingBottom: 36 }}>
            <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 22, color: palette.foreground }}>
              {editing ? formatLongDate(editing.date) : ""}
            </Text>
            <TextInput
              value={editBody}
              onChangeText={setEditBody}
              placeholder="Write freely…"
              placeholderTextColor={palette.mutedForeground}
              multiline
              style={{ fontFamily: FONTS.sans, fontSize: 17, lineHeight: 27, color: palette.foreground, minHeight: 200, textAlignVertical: "top", padding: 0 }}
            />
            <MoodRow value={editMood} onChange={setEditMood} api={props.api} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Pressable
                onPress={() => {
                  if (editing) props.api.deleteEntry(editing.id);
                  setEditing(null);
                }}
                style={{ paddingHorizontal: 12, paddingVertical: 12 }}
              >
                <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 15, color: palette.destructive }}>Delete</Text>
              </Pressable>
              <View style={{ flex: 1 }} />
              <Pressable onPress={() => setEditing(null)} style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
                <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 15, color: palette.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (editing) props.api.upsertEntry(editing.date, editBody, editMood);
                  setEditing(null);
                }}
                style={{ backgroundColor: palette.primary, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12 }}
              >
                <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 15, color: palette.primaryForeground }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
