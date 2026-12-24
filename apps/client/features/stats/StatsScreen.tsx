import { computed, Scroll, signal, Text, View } from "nsh";
import { Area, Bar, Grid, Line, Pie, Plot, PlotAxis } from "nsh/base/plot";
import { CATEGORIES, formatShortDate, todayKey, addDaysKey, weekdayIndex, WEEKDAYS_SHORT } from "@miranda/shared";
import { Separator } from "@miranda/ui";
import { ScreenLayout } from "../shell/ScreenLayout";
import { entries, items, journalStreak } from "../../core/store";

/** Category palette (hex so slices/legend match in both appearances). */
const CAT_COLORS: Record<string, string> = {
  Life: "#2F5D3E",
  Work: "#7A8FB0",
  Health: "#C4744E",
  Learning: "#D9A441",
  Home: "#8A7CA8",
  People: "#5B8C7A",
};
const FILLS = CATEGORIES.map((c) => `fill-[${CAT_COLORS[c]}]`);

interface CatRow { name: string; tasks: number }
interface DayRow { day: string; done: number; planned: number }
interface WeekRow { day: string; tasks: number }

export function StatsScreen() {
  const today = todayKey();
  const hoveredCat = signal<number | null>(null);
  const hoveredDay = signal<number | null>(null);

  const taskItems = computed(() => items().filter((i) => i.kind === "task"));

  const catRows = computed<CatRow[]>(() => {
    const from = addDaysKey(today, -29);
    return CATEGORIES.map((name) => ({
      name,
      tasks: taskItems().filter((i) => i.category === name && i.date >= from).length,
    })).filter((r) => r.tasks > 0);
  });
  const catTotal = computed(() => catRows().reduce((s, r) => s + r.tasks, 0));

  const dayRows = computed<DayRow[]>(() => {
    const rows: DayRow[] = [];
    for (let ago = 13; ago >= 0; ago--) {
      const day = addDaysKey(today, -ago);
      rows.push({
        day: formatShortDate(day),
        done: taskItems().filter((i) => i.completedAt && new Date(i.completedAt).toDateString() === new Date(day + "T12:00:00").toDateString()).length,
        planned: taskItems().filter((i) => i.date === day).length,
      });
    }
    return rows;
  });
  const dayMax = computed(() => Math.max(4, ...dayRows().flatMap((r) => [r.done, r.planned])));

  const weekRows = computed<WeekRow[]>(() =>
    WEEKDAYS_SHORT.map((day, idx) => ({
      day,
      tasks: taskItems().filter((i) => weekdayIndex(i.date) === idx).length,
    })),
  );
  const weekMax = computed(() => Math.max(4, ...weekRows().map((r) => r.tasks)));

  const doneCount = computed(() => taskItems().filter((i) => i.status === "done").length);
  const completion = computed(() => {
    const all = taskItems();
    return all.length === 0 ? 0 : Math.round((doneCount() / all.length) * 100);
  });
  const focusMin = computed(() =>
    taskItems().filter((i) => i.status !== "done").reduce((s, i) => s + (i.estimateMin ?? 0), 0),
  );
  const moodAvg = computed(() => {
    const withMood = entries().filter((e) => e.mood > 0);
    return withMood.length ? (withMood.reduce((s, e) => s + e.mood, 0) / withMood.length).toFixed(1) : "—";
  });

  const share = (n: number) => (catTotal() === 0 ? "0%" : `${Math.round((n / catTotal()) * 100)}%`);

  return (
    <ScreenLayout bare serif title="Stats" subtitle="Patterns, gently">
      <Scroll style={{ flex: 1 }}>
        <View class="gap-10 px-5 pb-32 pt-3">
          {/* Headline numbers — tonal tiles, no borders */}
          <View class="flex-row flex-wrap gap-3">
            <HeadlineTile value={String(doneCount())} label="Tasks done" />
            <HeadlineTile value={`${completion()}%`} label="Completion" />
            <HeadlineTile value={`${journalStreak()}d`} label="Journal streak" />
            <HeadlineTile value={focusMin() >= 60 ? `${(focusMin() / 60).toFixed(1)}h` : `${focusMin()}m`} label="Focus planned" />
            <HeadlineTile value={moodAvg()} label="Avg. mood" />
          </View>

          {/* Donut — tasks by category */}
          <View class="gap-4">
            <View class="gap-1">
              <Text class="font-display text-[22px] italic text-foreground">Where time goes</Text>
              <Text class="text-sm text-muted-foreground">Tasks by category · last 30 days</Text>
            </View>
            <If when={catRows().length > 0}>
              <View class="flex-row items-center gap-5">
                <Plot
                  data={catRows()}
                  accessibilityLabel={`Tasks by category, ${catTotal()} in the last 30 days`}
                  onHoverChange={({ index }) => hoveredCat.set(index)}
                  appearGeneration={1}
                  class="size-44"
                >
                  <Pie value="tasks" innerRadius="64%" padAngle={0.03} cornerRadius={4} sliceClass={(_, i) => FILLS[i % FILLS.length]} hoverLift={5} hoverDim={0.55} />
                  <View class="absolute inset-0 items-center justify-center">
                    <Text class="text-[11px] font-medium text-muted-foreground">
                      {hoveredCat() !== null ? catRows()[hoveredCat()!]?.name ?? "" : "tasks"}
                    </Text>
                    <Text class="text-[26px] font-semibold tabular-nums text-foreground">
                      {hoveredCat() !== null ? catRows()[hoveredCat()!]?.tasks ?? catTotal() : catTotal()}
                    </Text>
                  </View>
                </Plot>
                <View class="min-w-0 flex-1 gap-1.5">
                  <Each of={catRows()} key={(r) => r.name}>
                    {(row, i) => (
                      <View class="flex-row items-center gap-2.5" style={{ opacity: hoveredCat() === null || hoveredCat() === i() ? 1 : 0.45 }}>
                        <View class="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CAT_COLORS[row().name] }} />
                        <Text class="min-w-0 flex-1 text-sm text-foreground" style={{ numberOfLines: 1 }}>{row().name}</Text>
                        <Text class="text-sm tabular-nums text-foreground">{row().tasks}</Text>
                        <Text class="w-10 text-right text-sm tabular-nums text-muted-foreground">{share(row().tasks)}</Text>
                      </View>
                    )}
                  </Each>
                </View>
              </View>
            </If>
            <If when={catRows().length === 0}>
              <Text class="text-[15px] text-muted-foreground">No tasks in the last 30 days yet — add one from Today.</Text>
            </If>
          </View>

          <Separator />

          {/* Line — done vs planned, last 14 days */}
          <View class="gap-3">
            <View class="gap-1">
              <Text class="font-display text-[22px] italic text-foreground">Last 14 days</Text>
              <Text class="text-sm text-muted-foreground">
                {hoveredDay() !== null && dayRows()[hoveredDay()!]
                  ? `${dayRows()[hoveredDay()!].day} — ${dayRows()[hoveredDay()!].done} done, ${dayRows()[hoveredDay()!].planned} planned`
                  : "Done (green) vs planned (slate) tasks per day"}
              </Text>
            </View>
            <Plot
              data={dayRows()}
              y="done"
              yScale={{ type: "linear", domain: [0, dayMax()] }}
              accessibilityLabel="Tasks done and planned per day over the last 14 days"
              onHoverChange={({ index }) => hoveredDay.set(index)}
              appearGeneration={1}
              crossLineClass="w-px h-full bg-border"
              dotClass="size-2.5 rounded-full border-2 border-background bg-chart-1"
              class="h-48"
            >
              <Grid y={[0, dayMax() / 2, dayMax()]} class="stroke-border" />
              <Area class="fill-chart-1/15" />
              <Line class="stroke-chart-1 stroke-2" />
              <Line y="planned" class="stroke-chart-3 stroke-2" hoverDotClass="size-2.5 rounded-full border-2 border-background bg-chart-3" />
              <PlotAxis placement="bottom" tickValues={[0, 3, 6, 9, 13]} format={(v) => dayRows()[v]?.day ?? ""} labelClass="pt-1.5 text-[10px] text-muted-foreground" />
            </Plot>
          </View>

          <Separator />

          {/* Bar — tasks by weekday */}
          <View class="gap-3">
            <View class="gap-1">
              <Text class="font-display text-[22px] italic text-foreground">Your week shape</Text>
              <Text class="text-sm text-muted-foreground">Tasks by weekday, all time</Text>
            </View>
            <Plot
              data={weekRows()}
              xScale={{ type: "band", paddingInner: 0.35, paddingOuter: 0.1 }}
              yScale={{ type: "linear", domain: [0, weekMax()] }}
              accessibilityLabel="Tasks by weekday"
              appearGeneration={1}
              crossLineClass="w-full h-full bg-foreground/5"
              class="h-44"
            >
              <Grid y={[0, weekMax() / 2, weekMax()]} class="stroke-border" />
              <Bar value="tasks" class="fill-chart-2" cornerRadii={{ topLeft: 6, topRight: 6 }} label={(d) => `${d.tasks}`} labelClass="pb-1 text-xs tabular-nums text-muted-foreground" />
              <PlotAxis placement="bottom" format={(v) => WEEKDAYS_SHORT[v] ?? ""} labelClass="pt-1.5 text-[11px] text-muted-foreground" />
            </Plot>
            <Text class="text-sm leading-5 text-muted-foreground">
              {(() => {
                const busiest = weekRows().reduce((a, b) => (b.tasks > a.tasks ? b : a));
                return busiest.tasks > 0 ? `${busiest.day} is your busiest day — ${busiest.tasks} tasks land there.` : "Add a few tasks and your week shape will appear here.";
              })()}
            </Text>
          </View>
        </View>
      </Scroll>
    </ScreenLayout>
  );
}

function HeadlineTile(props: { value: string; label: string }) {
  return (
    <View class="min-w-[31%] flex-1 rounded-[24px] bg-secondary px-4 py-3.5">
      <Text class="text-[22px] font-semibold tabular-nums text-foreground">{props.value}</Text>
      <Text class="pt-0.5 text-xs text-muted-foreground">{props.label}</Text>
    </View>
  );
}
