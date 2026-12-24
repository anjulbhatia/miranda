import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ItemKind, PlanItem, Priority } from "@miranda/shared";
import { addDaysKey, CATEGORIES, isValidTime, parseDateKey, todayKey } from "@miranda/shared";
import { FONTS } from "../theme";
import type { AppApi, ItemDraft } from "../types";

const KINDS: { id: ItemKind; label: string }[] = [
  { id: "task", label: "Task" },
  { id: "event", label: "Event" },
  { id: "meeting", label: "Meeting" },
  { id: "reminder", label: "Reminder" },
];

export function PlanComposer(props: {
  visible: boolean;
  initial: PlanItem | null;
  presetKind: ItemKind;
  api: AppApi;
  onClose: () => void;
}) {
  const { palette } = props.api;
  // Draft state resets whenever the sheet opens for a (possibly new) item.
  const [kind, setKind] = useState<ItemKind>(props.initial?.kind ?? props.presetKind);
  const [title, setTitle] = useState(props.initial?.title ?? "");
  const [notes, setNotes] = useState(props.initial?.notes ?? "");
  const [date, setDate] = useState(props.initial?.date ?? todayKey());
  const [time, setTime] = useState(props.initial?.time ?? "");
  const [endTime, setEndTime] = useState(props.initial?.endTime ?? "");
  const [location, setLocation] = useState(props.initial?.location ?? "");
  const [category, setCategory] = useState(props.initial?.category ?? "Life");
  const [priority, setPriority] = useState<Priority>(props.initial?.priority ?? "medium");
  const [estimate, setEstimate] = useState<number | null>(props.initial?.estimateMin ?? null);
  const [error, setError] = useState("");

  if (!props.visible) return null;

  const save = () => {
    if (!title.trim()) return setError("Give it a title first.");
    if (!parseDateKey(date.trim())) return setError("Date looks off. Use YYYY-MM-DD.");
    if (time.trim() && !isValidTime(time.trim())) return setError("Time looks off. Use HH:MM.");
    if (endTime.trim() && !isValidTime(endTime.trim())) return setError("End time looks off. Use HH:MM.");
    const draft: ItemDraft = {
      kind,
      title: title.trim(),
      notes: notes.trim(),
      date: date.trim(),
      time: time.trim() || null,
      endTime: endTime.trim() || null,
      location: location.trim() || null,
      category,
      priority,
      estimateMin: estimate,
    };
    if (props.initial) props.api.updateItem(props.initial.id, draft);
    else props.api.addItem(draft);
    props.onClose();
  };

  const chip = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: selected ? palette.primary : palette.secondary,
      }}
    >
      <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: selected ? palette.primaryForeground : palette.foreground }}>{label}</Text>
    </Pressable>
  );

  const field = (label: string, value: string, onChange: (v: string) => void, placeholder: string, multiline = false) => (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={palette.mutedForeground}
        multiline={multiline}
        style={{
          fontFamily: FONTS.sans,
          fontSize: 16,
          color: palette.foreground,
          backgroundColor: palette.secondary,
          borderRadius: 16,
          paddingHorizontal: 14,
          paddingVertical: multiline ? 12 : 10,
          minHeight: multiline ? 70 : undefined,
          textAlignVertical: multiline ? "top" : undefined,
        }}
      />
    </View>
  );

  return (
    <Modal visible={props.visible} transparent animationType="slide" onRequestClose={props.onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: palette.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: "92%" }}>
          <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 36 }}>
            <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 24, color: palette.foreground }}>
              {props.initial ? "Edit" : "Add to your day"}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {KINDS.map((k) => chip(k.label, kind === k.id, () => setKind(k.id)))}
            </View>
            {field("Title", title, setTitle, kind === "task" ? "What needs doing?" : "What's happening?")}
            <View style={{ gap: 8 }}>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>When</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {chip("Today", date === todayKey(), () => setDate(todayKey()))}
                {chip("Tomorrow", date === addDaysKey(todayKey(), 1), () => setDate(addDaysKey(todayKey(), 1)))}
                {chip("In 3 days", date === addDaysKey(todayKey(), 3), () => setDate(addDaysKey(todayKey(), 3)))}
                {chip("Next week", date === addDaysKey(todayKey(), 7), () => setDate(addDaysKey(todayKey(), 7)))}
              </View>
              {field("Date", date, setDate, "YYYY-MM-DD")}
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>{field(kind === "task" ? "At (optional)" : "Start", time, setTime, "HH:MM")}</View>
              {(kind === "event" || kind === "meeting") && (
                <View style={{ flex: 1 }}>{field("Ends", endTime, setEndTime, "HH:MM")}</View>
              )}
            </View>
            {(kind === "event" || kind === "meeting") && field("Where", location, setLocation, "Place or call link")}
            <View style={{ gap: 8 }}>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>Category</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {CATEGORIES.map((c) => chip(c, category === c, () => setCategory(c)))}
              </View>
            </View>
            {kind === "task" && (
              <>
                <View style={{ gap: 8 }}>
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>Priority</Text>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {chip("Low", priority === "low", () => setPriority("low"))}
                    {chip("Medium", priority === "medium", () => setPriority("medium"))}
                    {chip("High", priority === "high", () => setPriority("high"))}
                  </View>
                </View>
                <View style={{ gap: 8 }}>
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>Focus time</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {chip("None", estimate === null, () => setEstimate(null))}
                    {[15, 30, 60, 90].map((m) => chip(`${m}m`, estimate === m, () => setEstimate(m)))}
                  </View>
                </View>
              </>
            )}
            {field("Notes (optional)", notes, setNotes, "Anything worth remembering…", true)}
            {error ? <Text style={{ fontFamily: FONTS.sans, fontSize: 14, color: palette.destructive }}>{error}</Text> : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              {props.initial && (
                <Pressable
                  onPress={() => {
                    props.api.deleteItem(props.initial!.id);
                    props.onClose();
                  }}
                  style={{ paddingHorizontal: 12, paddingVertical: 10 }}
                >
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 15, color: palette.destructive }}>Delete</Text>
                </Pressable>
              )}
              <View style={{ flex: 1 }} />
              <Pressable onPress={props.onClose} style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
                <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 15, color: palette.foreground }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={save}
                style={{ backgroundColor: palette.primary, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12 }}
              >
                <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 15, color: palette.primaryForeground }}>
                  {props.initial ? "Save changes" : "Add it"}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
