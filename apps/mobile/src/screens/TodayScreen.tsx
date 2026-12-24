import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { ItemKind, PlanItem } from "@miranda/shared";
import { formatLongDate, relativeDayLabel, todayKey } from "@miranda/shared";
import { FONTS } from "../theme";
import type { AppApi } from "../types";
import { PlanComposer } from "./PlanComposer";

const KIND_LABEL: Record<ItemKind, string> = { task: "Task", event: "Event", meeting: "Meeting", reminder: "Reminder" };
const KIND_DOT: Record<ItemKind, string> = { task: "#2F5D3E", event: "#7A8FB0", meeting: "#D9A441", reminder: "#C4744E" };

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const byTime = (a: PlanItem, b: PlanItem) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99") || a.createdAt - b.createdAt;
const byDay = (a: PlanItem, b: PlanItem) => a.date.localeCompare(b.date) || byTime(a, b);

export function TodayScreen(props: { items: PlanItem[]; api: AppApi }) {
  const { palette } = props.api;
  const today = todayKey();
  const [quick, setQuick] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<PlanItem | null>(null);
  const [presetKind, setPresetKind] = useState<ItemKind>("task");
  const [openNonce, setOpenNonce] = useState(0);

  const openNew = (kind: ItemKind = "task") => {
    setEditing(null);
    setPresetKind(kind);
    setOpenNonce((n) => n + 1);
    setComposerOpen(true);
  };
  const openEdit = (item: PlanItem) => {
    setEditing(item);
    setPresetKind(item.kind);
    setOpenNonce((n) => n + 1);
    setComposerOpen(true);
  };

  const timedToday = useMemo(() => props.items.filter((i) => i.date === today && i.time).sort(byTime), [props.items, today]);
  const openTasks = useMemo(() => props.items.filter((i) => i.kind === "task" && i.status !== "done").sort(byDay), [props.items]);
  const doneToday = useMemo(
    () => props.items.filter((i) => i.kind === "task" && i.status === "done" && i.completedAt && new Date(i.completedAt).toDateString() === new Date().toDateString()),
    [props.items],
  );
  const upcoming = useMemo(() => props.items.filter((i) => i.date > today && i.status !== "done").sort(byDay).slice(0, 3), [props.items, today]);
  const nextTimed = useMemo(() => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return timedToday.find((i) => (i.time ?? "") >= hhmm) ?? null;
  }, [timedToday]);

  const submitQuick = () => {
    const title = quick.trim();
    if (!title) return;
    props.api.addItem({ kind: "task", title, notes: "", date: today, time: null, endTime: null, location: null, category: "Life", priority: "medium", estimateMin: null });
    setQuick("");
  };

  const serif = { fontFamily: FONTS.serifItalic, color: palette.foreground } as const;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120, gap: 26 }} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={{ ...serif, fontSize: 30, lineHeight: 34 }}>{formatLongDate(today)}</Text>
          <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground, marginTop: 2 }}>{greeting()}</Text>
        </View>

        {/* Quick add */}
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: palette.secondary, borderRadius: 999, paddingLeft: 20, paddingRight: 6, paddingVertical: 4 }}>
          <TextInput
            value={quick}
            onChangeText={setQuick}
            onSubmitEditing={submitQuick}
            placeholder="Add a task for today…"
            placeholderTextColor={palette.mutedForeground}
            returnKeyType="send"
            style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 16, color: palette.foreground, paddingVertical: 10 }}
          />
          <Pressable
            onPress={submitQuick}
            accessibilityLabel="Add task"
            style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: quick.trim() ? palette.primary : "transparent" }}
          >
            <Text style={{ fontSize: 22, lineHeight: 24, color: quick.trim() ? palette.primaryForeground : palette.mutedForeground }}>+</Text>
          </Pressable>
        </View>

        {/* Next up */}
        {nextTimed && (
          <Pressable onPress={() => openEdit(nextTimed)} style={{ flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: palette.accent, borderRadius: 28, paddingHorizontal: 20, paddingVertical: 16 }}>
            <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: KIND_DOT[nextTimed.kind] }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 11, letterSpacing: 1.5, color: palette.accentForeground, opacity: 0.7 }}>
                NEXT · {nextTimed.time}
              </Text>
              <Text numberOfLines={1} style={{ fontFamily: FONTS.sansSemiBold, fontSize: 16, color: palette.accentForeground }}>{nextTimed.title}</Text>
            </View>
          </Pressable>
        )}

        {/* Timeline */}
        {timedToday.length > 0 && (
          <View style={{ gap: 6 }}>
            <Text style={{ ...serif, fontSize: 22 }}>Today's flow</Text>
            {timedToday.map((item) => (
              <Pressable key={item.id} onPress={() => openEdit(item)} style={{ flexDirection: "row", gap: 12, paddingVertical: 8 }}>
                <Text style={{ width: 48, fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground, paddingTop: 8 }}>{item.time}</Text>
                <View style={{ alignItems: "center" }}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: palette.secondary, alignItems: "center", justifyContent: "center" }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: KIND_DOT[item.kind] }} />
                  </View>
                  <View style={{ width: 1, flex: 1, backgroundColor: palette.border, marginTop: 4 }} />
                </View>
                <View style={{ flex: 1, paddingTop: 2 }}>
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 16, color: palette.foreground }}>{item.title}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground, marginTop: 2 }}>
                    {item.endTime ? `${item.time}–${item.endTime}` : item.time}
                    {item.location ? ` · ${item.location}` : ""} · {item.category}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Tasks */}
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}>
            <Text style={{ ...serif, fontSize: 22 }}>To do</Text>
            {openTasks.length > 0 && (
              <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground }}>{openTasks.length} open</Text>
            )}
          </View>
          {openTasks.map((item) => (
            <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 7 }}>
              <Pressable
                onPress={() => props.api.toggleTask(item.id)}
                accessibilityLabel={`Toggle ${item.title}`}
                style={{
                  width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: "center", justifyContent: "center",
                  borderColor: item.priority === "high" ? "#C4744E" : palette.border,
                }}
              />
              <Pressable onPress={() => openEdit(item)} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text numberOfLines={1} style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 16, color: palette.foreground }}>{item.title}</Text>
                {item.date !== today && (
                  <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 12, color: item.date < today ? palette.destructive : palette.mutedForeground }}>
                    {relativeDayLabel(item.date, today)}
                  </Text>
                )}
                {item.time && <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: palette.mutedForeground }}>{item.time}</Text>}
                <View style={{ backgroundColor: palette.secondary, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 11, color: palette.mutedForeground }}>{item.category}</Text>
                </View>
              </Pressable>
            </View>
          ))}
          {openTasks.length === 0 && (
            <Text style={{ fontFamily: FONTS.sans, fontSize: 15, lineHeight: 22, color: palette.mutedForeground, paddingVertical: 6 }}>
              Nothing open. Add one above, or use the + for meetings and events.
            </Text>
          )}
        </View>

        {/* Done today */}
        {doneToday.length > 0 && (
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 18, color: palette.mutedForeground }}>Done today</Text>
            {doneToday.map((item) => (
              <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 3 }}>
                <Pressable
                  onPress={() => props.api.toggleTask(item.id)}
                  accessibilityLabel={`Toggle ${item.title}`}
                  style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: palette.primary, alignItems: "center", justifyContent: "center" }}
                >
                  <Text style={{ color: palette.primaryForeground, fontSize: 13, lineHeight: 15 }}>✓</Text>
                </Pressable>
                <Text numberOfLines={1} style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 15, color: palette.mutedForeground, textDecorationLine: "line-through" }}>
                  {item.title}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Coming up */}
        {upcoming.length > 0 && (
          <View style={{ gap: 4 }}>
            <Text style={{ ...serif, fontSize: 22 }}>Coming up</Text>
            {upcoming.map((item) => (
              <Pressable key={item.id} onPress={() => openEdit(item)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 7 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: palette.secondary, alignItems: "center", justifyContent: "center" }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: KIND_DOT[item.kind] }} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ fontFamily: FONTS.sans, fontSize: 16, color: palette.foreground }}>{item.title}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground }}>
                    {relativeDayLabel(item.date, today)}{item.time ? ` · ${item.time}` : ""}{item.location ? ` · ${item.location}` : ""}
                  </Text>
                </View>
                <Text style={{ color: palette.mutedForeground, fontSize: 18 }}>›</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["meeting", "event", "reminder"] as ItemKind[]).map((k) => (
            <Pressable key={k} onPress={() => openNew(k)} style={{ backgroundColor: palette.secondary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 }}>
              <Text style={{ fontFamily: FONTS.sansMedium, fontSize: 13, color: palette.foreground }}>+ {KIND_LABEL[k]}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <PlanComposer
        key={openNonce}
        visible={composerOpen}
        initial={editing}
        presetKind={presetKind}
        api={props.api}
        onClose={() => setComposerOpen(false)}
      />
    </View>
  );
}
