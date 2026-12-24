import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import type { JournalEntry, PlanItem } from "@miranda/shared";
import { addDaysKey, CATEGORIES, formatShortDate, todayKey, weekdayIndex, WEEKDAYS_SHORT } from "@miranda/shared";
import { CAT_COLORS, FONTS } from "../theme";
import type { AppApi } from "../types";
import { journalStreak } from "../store";
import { DayLines, Donut, WeekBars } from "../components/charts";

export function StatsScreen(props: { items: PlanItem[]; entries: JournalEntry[]; api: AppApi }) {
  const { palette } = props.api;
  const today = todayKey();

  const tasks = useMemo(() => props.items.filter((i) => i.kind === "task"), [props.items]);

  const catRows = useMemo(() => {
    const from = addDaysKey(today, -29);
    return CATEGORIES.map((name) => ({
      label: name,
      color: CAT_COLORS[name],
      value: tasks.filter((i) => i.category === name && i.date >= from).length,
    })).filter((r) => r.value > 0);
  }, [tasks, today]);
  const catTotal = catRows.reduce((s, r) => s + r.value, 0);

  const dayRows = useMemo(() => {
    const rows = [];
    for (let ago = 13; ago >= 0; ago--) {
      const day = addDaysKey(today, -ago);
      const noon = new Date(`${day}T12:00:00`);
      rows.push({
        label: formatShortDate(day),
        done: tasks.filter((i) => i.completedAt && new Date(i.completedAt).toDateString() === noon.toDateString()).length,
        planned: tasks.filter((i) => i.date === day).length,
      });
    }
    return rows;
  }, [tasks, today]);

  const weekRows = useMemo(
    () => WEEKDAYS_SHORT.map((label, idx) => ({ label, value: tasks.filter((i) => weekdayIndex(i.date) === idx).length })),
    [tasks],
  );
  const busiest = weekRows.reduce((a, b) => (b.value > a.value ? b : a));

  const doneCount = tasks.filter((i) => i.status === "done").length;
  const completion = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const focusMin = tasks.filter((i) => i.status !== "done").reduce((s, i) => s + (i.estimateMin ?? 0), 0);
  const withMood = props.entries.filter((e) => e.mood > 0);
  const moodAvg = withMood.length ? (withMood.reduce((s, e) => s + e.mood, 0) / withMood.length).toFixed(1) : "—";

  const tile = (value: string, label: string) => (
    <View key={label} style={{ minWidth: "31%", flexGrow: 1, backgroundColor: palette.secondary, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 14 }}>
      <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 22, color: palette.foreground }}>{value}</Text>
      <Text style={{ fontFamily: FONTS.sans, fontSize: 12, color: palette.mutedForeground, marginTop: 2 }}>{label}</Text>
    </View>
  );

  const heading = (title: string, sub: string) => (
    <View style={{ gap: 2 }}>
      <Text style={{ fontFamily: FONTS.serifItalic, fontSize: 22, color: palette.foreground }}>{title}</Text>
      <Text style={{ fontFamily: FONTS.sans, fontSize: 13, color: palette.mutedForeground }}>{sub}</Text>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120, gap: 36 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {tile(String(doneCount), "Tasks done")}
        {tile(`${completion}%`, "Completion")}
        {tile(`${journalStreak(props.entries)}d`, "Journal streak")}
        {tile(focusMin >= 60 ? `${(focusMin / 60).toFixed(1)}h` : `${focusMin}m`, "Focus planned")}
        {tile(moodAvg, "Avg. mood")}
      </View>

      <View style={{ gap: 16 }}>
        {heading("Where time goes", "Tasks by category · last 30 days")}
        {catRows.length > 0 ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
            <Donut data={catRows} centerLabel="tasks" centerValue={String(catTotal)} />
            <View style={{ flex: 1, gap: 10 }}>
              {catRows.map((r) => (
                <View key={r.label} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: r.color }} />
                  <Text style={{ flex: 1, fontFamily: FONTS.sans, fontSize: 14, color: palette.foreground }}>{r.label}</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 14, color: palette.foreground }}>{r.value}</Text>
                  <Text style={{ fontFamily: FONTS.sans, fontSize: 14, color: palette.mutedForeground, width: 40, textAlign: "right" }}>
                    {catTotal ? `${Math.round((r.value / catTotal) * 100)}%` : "0%"}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <Text style={{ fontFamily: FONTS.sans, fontSize: 15, color: palette.mutedForeground }}>
            No tasks in the last 30 days yet — add one from Today.
          </Text>
        )}
      </View>

      <View style={{ height: 1, backgroundColor: palette.border }} />

      <View style={{ gap: 12 }}>
        {heading("Last 14 days", "Done (green) vs planned (slate) tasks per day")}
        <DayLines rows={dayRows} doneColor={palette.chart[0]} plannedColor={palette.chart[2]} muted={palette.mutedForeground} />
      </View>

      <View style={{ height: 1, backgroundColor: palette.border }} />

      <View style={{ gap: 12 }}>
        {heading("Your week shape", "Tasks by weekday, all time")}
        <WeekBars rows={weekRows} color={palette.chart[1]} muted={palette.mutedForeground} foreground={palette.foreground} />
        <Text style={{ fontFamily: FONTS.sans, fontSize: 14, lineHeight: 20, color: palette.mutedForeground }}>
          {busiest.value > 0
            ? `${busiest.label} is your busiest day — ${busiest.value} tasks land there.`
            : "Add a few tasks and your week shape will appear here."}
        </Text>
      </View>
    </ScrollView>
  );
}
