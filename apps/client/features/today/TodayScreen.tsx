import { cleanup, computed, effect, Notifications, Scroll, signal, Text, token, View } from "nsh";
import type { ItemKind, PlanItem } from "@miranda/shared";
import { formatLongDate, relativeDayLabel, todayKey } from "@miranda/shared";
import { Chip, Icon, IconButton, Modal, snackbar } from "@miranda/ui";
import { Input } from "nsh/base";
import { ScreenLayout } from "../shell/ScreenLayout";
import { PlanComposer } from "../plan/PlanComposer";
import { addItem, items, toggleTask } from "../../core/store";

const KIND_META: Record<ItemKind, { label: string; icon: "check-circle" | "calendar-blank" | "users" | "alarm"; bg: string }> = {
  task: { label: "Task", icon: "check-circle", bg: "bg-accent" },
  event: { label: "Event", icon: "calendar-blank", bg: "bg-chart-3/20" },
  meeting: { label: "Meeting", icon: "users", bg: "bg-chart-2/20" },
  reminder: { label: "Reminder", icon: "alarm", bg: "bg-chart-4/20" },
};

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const byTime = (a: PlanItem, b: PlanItem) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99") || a.createdAt - b.createdAt;
const byDay = (a: PlanItem, b: PlanItem) => a.date.localeCompare(b.date) || byTime(a, b);

export function TodayScreen() {
  const today = todayKey();
  const quick = signal("");
  const composerOpen = signal(false);
  const editing = signal<PlanItem | null>(null);
  const presetKind = signal<ItemKind>("task");

  const openNew = (kind: ItemKind = "task") => {
    editing.set(null);
    presetKind.set(kind);
    composerOpen.set(true);
  };
  const openEdit = (item: PlanItem) => {
    editing.set(item);
    composerOpen.set(true);
  };

  const timedToday = computed(() => items().filter((i) => i.date === today && i.time).sort(byTime));
  const openTasks = computed(() =>
    items().filter((i) => i.kind === "task" && i.status !== "done").sort(byDay),
  );
  const doneToday = computed(() =>
    items().filter((i) => i.kind === "task" && i.status === "done" && i.completedAt && new Date(i.completedAt).toDateString() === new Date().toDateString()),
  );
  const overdueCount = computed(() => items().filter((i) => i.status !== "done" && i.date < today).length);
  const upcoming = computed(() => items().filter((i) => i.date > today && i.status !== "done").sort(byDay).slice(0, 3));
  const nextTimed = computed(() => {
    const now = new Date();
    const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return timedToday().find((i) => (i.time ?? "") >= nowHHMM) ?? null;
  });

  const submitQuick = () => {
    const title = quick().trim();
    if (!title) return;
    addItem({ kind: "task", title, notes: "", date: today, time: null, endTime: null, location: null, category: "Life", priority: "medium", estimateMin: null });
    quick.set("");
    snackbar.show("Added to today.");
  };

  // Due reminders ping while the app is open (NSH notifications are immediate-only;
  // there is no background scheduler to fire them later).
  effect(() => {
    const notified = new Set<string>();
    const check = () => {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      for (const i of items()) {
        if (i.kind !== "reminder" || i.status === "done" || notified.has(i.id)) continue;
        if (i.date === today && i.time && i.time <= nowHHMM) {
          notified.add(i.id);
          Notifications.show({ id: `reminder-${i.id}`, title: i.title, body: `Due ${i.time}` }).catch(() => undefined);
        }
      }
    };
    check();
    const id = setInterval(check, 30000);
    cleanup(() => clearInterval(id));
  });

  return (
    <ScreenLayout
      bare
      serif
      large
      title={formatLongDate(today)}
      subtitle={greeting()}
      trailing={
        <>
          <IconButton
            icon="bell"
            label="Due and overdue"
            badge={overdueCount() > 0 ? String(overdueCount()) : undefined}
            onPress={() =>
              snackbar.show(overdueCount() > 0 ? `${overdueCount()} overdue — they're waiting in To do below.` : "Nothing overdue. Lovely.")
            }
          />
          <IconButton icon="plus" label="Add to plan" onPress={() => openNew()} />
        </>
      }
    >
      <Scroll style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <View class="gap-8 px-5 pb-32 pt-3">
          {/* Quick add */}
          <View class="flex-row items-center gap-2 rounded-full bg-secondary py-1 pl-5 pr-1.5">
            <Input
              testID="today-quick"
              value={quick()}
              onChange={({ value }) => quick.set(value)}
              onSubmit={submitQuick}
              placeholder="Add a task for today…"
              returnKeyType="send"
              submitBehavior="submit"
              class="min-w-0 flex-1 py-2.5 text-base text-foreground placeholder:text-muted-foreground"
              style={{ fontSize: 16 }}
            />
            <View
              role="button"
              accessibilityLabel="Add task"
              onPress={submitQuick}
              class={`h-10 w-10 items-center justify-center rounded-full ${quick().trim() ? "bg-primary" : "bg-transparent"}`}
              style={{ opacity: quick().trim() ? 1 : 0.45 }}
            >
              <Icon name="plus" size={19} color={quick().trim() ? "#ffffff" : "#737373"} />
            </View>
          </View>

          {/* Next up */}
          <If when={nextTimed()}>
            {(next) => (
              <View class="flex-row items-center gap-3.5 rounded-[28px] bg-accent px-5 py-4">
                <View class="h-11 w-11 items-center justify-center rounded-full bg-background/70">
                  <Icon name={KIND_META[next().kind].icon} size={20} color={token("primary")} />
                </View>
                <View class="min-w-0 flex-1">
                  <Text class="text-[11px] font-semibold uppercase tracking-widest text-accent-foreground/70">Next · {next().time}</Text>
                  <Text class="text-base font-semibold text-accent-foreground" style={{ numberOfLines: 1 }}>{next().title}</Text>
                </View>
                <Icon name="clock" size={18} color={token("muted-foreground")} />
              </View>
            )}
          </If>

          {/* Timeline */}
          <If when={timedToday().length > 0}>
            <View class="gap-4">
              <Text class="font-display text-[22px] italic text-foreground">Today's flow</Text>
              <View>
                <Each of={timedToday()} key={(i) => i.id}>
                  {(item) => (
                    <View role="button" accessibilityLabel={`${KIND_META[item().kind].label}: ${item().title}`} onPress={() => openEdit(item())} class="flex-row gap-3 pb-5 active:opacity-70">
                      <Text class="w-12 pt-2 text-sm tabular-nums text-muted-foreground">{item().time}</Text>
                      <View class="items-center">
                        <View class={`h-9 w-9 items-center justify-center rounded-full ${KIND_META[item().kind].bg}`}>
                          <Icon name={KIND_META[item().kind].icon} size={17} color={token("foreground")} />
                        </View>
                        <View class="w-px flex-1 bg-border" />
                      </View>
                      <View class="min-w-0 flex-1 pt-1.5">
                        <Text class="text-base font-medium text-foreground">{item().title}</Text>
                        <Text class="pt-0.5 text-sm text-muted-foreground" style={{ numberOfLines: 1 }}>
                          {item().endTime ? `${item().time}–${item().endTime}` : item().time}
                          {item().location ? ` · ${item().location}` : ""}
                          {` · ${item().category}`}
                        </Text>
                      </View>
                    </View>
                  )}
                </Each>
              </View>
            </View>
          </If>

          {/* Tasks */}
          <View class="gap-3">
            <View class="flex-row items-baseline justify-between">
              <Text class="font-display text-[22px] italic text-foreground">To do</Text>
              <If when={openTasks().length}>
                {(n) => <Text class="text-sm text-muted-foreground">{`${n()} open`}</Text>}
              </If>
            </View>
            <Each of={openTasks()} key={(i) => i.id}>
              {(item) => (
                <View class="flex-row items-center gap-3 py-1">
                  <View
                    role="button"
                    accessibilityLabel={`Toggle ${item().title}`}
                    onPress={() => toggleTask(item().id)}
                    class="h-8 w-8 items-center justify-center rounded-full border-2 border-border active:bg-accent"
                    style={{ borderColor: item().priority === "high" ? token("chart-4") : undefined }}
                  >
                    <If when={item().status === "done"}>
                      <Icon name="check" size={15} color="#ffffff" />
                    </If>
                  </View>
                  <View role="button" accessibilityLabel={`Edit ${item().title}`} onPress={() => openEdit(item())} class="min-w-0 flex-1 flex-row items-center gap-2 active:opacity-70">
                    <Text class="min-w-0 flex-1 text-base text-foreground" style={{ numberOfLines: 1 }}>{item().title}</Text>
                    <If when={item().date !== today}>
                      <Text class={`text-xs ${item().date < today ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                        {relativeDayLabel(item().date, today)}
                      </Text>
                    </If>
                    <If when={item().time}>
                      <Text class="text-xs tabular-nums text-muted-foreground">{item().time}</Text>
                    </If>
                    <View class="rounded-full bg-secondary px-2 py-0.5">
                      <Text class="text-[11px] font-medium text-muted-foreground">{item().category}</Text>
                    </View>
                  </View>
                </View>
              )}
            </Each>
            <If when={openTasks().length === 0}>
              <Text class="py-2 text-[15px] leading-6 text-muted-foreground">
                Nothing open. Add one above, or press + for meetings and events.
              </Text>
            </If>
          </View>

          {/* Done today */}
          <If when={doneToday().length > 0}>
            <View class="gap-2">
              <Text class="font-display text-lg italic text-muted-foreground">Done today</Text>
              <Each of={doneToday()} key={(i) => i.id}>
                {(item) => (
                  <View class="flex-row items-center gap-3 py-0.5">
                    <View
                      role="button"
                      accessibilityLabel={`Toggle ${item().title}`}
                      onPress={() => toggleTask(item().id)}
                      class="h-7 w-7 items-center justify-center rounded-full bg-primary"
                    >
                      <Icon name="check" size={13} color="#ffffff" />
                    </View>
                    <Text class="flex-1 text-[15px] text-muted-foreground line-through" style={{ numberOfLines: 1 }}>{item().title}</Text>
                  </View>
                )}
              </Each>
            </View>
          </If>

          {/* Coming up */}
          <If when={upcoming().length > 0}>
            <View class="gap-3">
              <Text class="font-display text-[22px] italic text-foreground">Coming up</Text>
              <Each of={upcoming()} key={(i) => i.id}>
                {(item) => (
                  <View role="button" accessibilityLabel={`Edit ${item().title}`} onPress={() => openEdit(item())} class="flex-row items-center gap-3 py-1 active:opacity-70">
                    <View class={`h-9 w-9 items-center justify-center rounded-full ${KIND_META[item().kind].bg}`}>
                      <Icon name={KIND_META[item().kind].icon} size={16} color={token("foreground")} />
                    </View>
                    <View class="min-w-0 flex-1">
                      <Text class="text-base text-foreground" style={{ numberOfLines: 1 }}>{item().title}</Text>
                      <Text class="text-sm text-muted-foreground" style={{ numberOfLines: 1 }}>
                        {relativeDayLabel(item().date, today)}{item().time ? ` · ${item().time}` : ""}{item().location ? ` · ${item().location}` : ""}
                      </Text>
                    </View>
                    <Icon name="caret-right" size={15} color="#a3a3a3" />
                  </View>
                )}
              </Each>
            </View>
          </If>

          <View class="flex-row flex-wrap gap-2 pt-1">
            <Chip label="+ Meeting" onPress={() => openNew("meeting")} />
            <Chip label="+ Event" onPress={() => openNew("event")} />
            <Chip label="+ Reminder" onPress={() => openNew("reminder")} />
          </View>
        </View>
      </Scroll>

      <Modal
        open={composerOpen()}
        onOpenChange={(o) => composerOpen.set(o)}
        title={editing() ? "Edit" : "Add to your day"}
      >
        <If when={composerOpen()}>
          <Scroll style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
            <PlanComposer initial={editing()} presetKind={presetKind()} onClose={() => composerOpen.set(false)} />
          </Scroll>
        </If>
      </Modal>
    </ScreenLayout>
  );
}
