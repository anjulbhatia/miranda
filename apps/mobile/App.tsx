import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";
import type { ItemKind, JournalEntry, PlanItem } from "@miranda/shared";
import { seedData } from "@miranda/shared";
import { COLORS, FONTS } from "./src/theme";
import { loadState, newId, saveState, type JournalState } from "./src/store";
import type { AppApi, ItemDraft } from "./src/types";
import { TodayScreen } from "./src/screens/TodayScreen";
import { JournalScreen } from "./src/screens/JournalScreen";
import { StatsScreen } from "./src/screens/StatsScreen";

type TabId = "today" | "journal" | "stats";
const TABS: { id: TabId; title: string }[] = [
  { id: "today", title: "Today" },
  { id: "journal", title: "Journal" },
  { id: "stats", title: "Stats" },
];
const TITLES: Record<TabId, string> = { today: "Miranda", journal: "Journal", stats: "Stats" };

function Shell() {
  const scheme = useColorScheme();
  const palette = COLORS[scheme === "dark" ? "dark" : "light"];
  const [fontsLoaded] = useFonts({
    [FONTS.sans]: Inter_400Regular,
    [FONTS.sansMedium]: Inter_500Medium,
    [FONTS.sansSemiBold]: Inter_600SemiBold,
    [FONTS.sansBold]: Inter_700Bold,
    [FONTS.serif]: InstrumentSerif_400Regular,
    [FONTS.serifItalic]: InstrumentSerif_400Regular_Italic,
  });
  const [state, setState] = useState<JournalState | null>(null);
  const [tab, setTab] = useState<TabId>("today");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadState();
      if (!cancelled) setState(loaded);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback((fn: (s: JournalState) => JournalState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = fn(prev);
      void saveState(next);
      return next;
    });
  }, []);

  const api = useMemo<AppApi>(
    () => ({
      palette,
      addItem: (draft: ItemDraft) =>
        update((s) => ({
          ...s,
          items: [
            ...s.items,
            { ...draft, id: newId("i"), status: "todo" as const, createdAt: Date.now(), completedAt: null },
          ],
        })),
      updateItem: (id: string, draft: ItemDraft) =>
        update((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...draft } : i)) })),
      deleteItem: (id: string) => update((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) })),
      toggleTask: (id: string) =>
        update((s) => ({
          ...s,
          items: s.items.map((i) =>
            i.id === id
              ? { ...i, status: i.status === "done" ? ("todo" as const) : ("done" as const), completedAt: i.status === "done" ? null : Date.now() }
              : i,
          ),
        })),
      upsertEntry: (date: string, body: string, mood: number) =>
        update((s) => {
          const existing = s.entries.find((e) => e.date === date);
          if (existing) {
            return { ...s, entries: s.entries.map((e) => (e.id === existing.id ? { ...e, body, mood, updatedAt: Date.now() } : e)) };
          }
          const created: JournalEntry = { id: newId("e"), date, body, mood, createdAt: Date.now(), updatedAt: Date.now() };
          return { ...s, entries: [created, ...s.entries] };
        }),
      deleteEntry: (id: string) => update((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) })),
    }),
    [palette, update],
  );

  if (!fontsLoaded || !state) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.background, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 44, color: palette.foreground }}>miranda</Text>
        <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground, marginTop: 8 }}>JOURNAL · PLAN · REVIEW</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.background }} edges={["top", "left", "right"]}>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6 }}>
        <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 24, color: palette.foreground }}>{TITLES[tab]}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, display: tab === "today" ? "flex" : "none" }}><TodayScreen items={state.items} api={api} /></View>
        <View style={{ flex: 1, display: tab === "journal" ? "flex" : "none" }}><JournalScreen entries={state.entries} api={api} /></View>
        <View style={{ flex: 1, display: tab === "stats" ? "flex" : "none" }}><StatsScreen items={state.items} entries={state.entries} api={api} /></View>
      </View>

      {/* Floating pill tab bar (mirrors the NSH client's) */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute", left: 16, right: 16, bottom: 18,
          backgroundColor: palette.background, borderRadius: 999, borderWidth: 1, borderColor: palette.border,
          flexDirection: "row", padding: 6,
          shadowColor: "#000", shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8,
        }}
      >
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              accessibilityLabel={t.title}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={{
                flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 999,
                backgroundColor: active ? palette.secondary : "transparent",
              }}
            >
              <Text style={{ fontFamily: active ? FONTS.sansSemiBold : FONTS.sans, fontSize: 13, color: active ? palette.foreground : palette.mutedForeground }}>
                {t.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

// Re-exported for parity checks against the NSH build's seed shape.
export { seedData };
export type { ItemKind, PlanItem };
