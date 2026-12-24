import { Notifications, signal, Text, View } from "nsh";
import type { ItemKind, PlanItem, Priority } from "@miranda/shared";
import { addDaysKey, CATEGORIES, isValidTime, parseDateKey, todayKey } from "@miranda/shared";
import { Button, Chip, confirmDialog, snackbar, Tabs, TextField } from "@miranda/ui";
import { addItem, deleteItem, updateItem } from "../../core/store";

/** Add/edit form for tasks, events, meetings and reminders.
 * Mounted fresh on each open (parent renders it inside an `<If>`), so its
 * signals start from `initial` every time. Free-form: tonal chips, no boxes. */
export function PlanComposer(props: { initial: PlanItem | null; presetKind: ItemKind; onClose: () => void }) {
  const initial = props.initial;
  const kind = signal<ItemKind>(initial?.kind ?? props.presetKind);
  const title = signal(initial?.title ?? "");
  const notes = signal(initial?.notes ?? "");
  const date = signal(initial?.date ?? todayKey());
  const time = signal(initial?.time ?? "");
  const endTime = signal(initial?.endTime ?? "");
  const location = signal(initial?.location ?? "");
  const category = signal(initial?.category ?? "Life");
  const priority = signal<Priority>(initial?.priority ?? "medium");
  const estimate = signal<number | null>(initial?.estimateMin ?? null);
  const error = signal("");

  const save = () => {
    if (title().trim().length === 0) return error.set("Give it a title first.");
    if (!parseDateKey(date().trim())) return error.set("Date looks off. Use YYYY-MM-DD, e.g. 2026-12-24.");
    if (time().trim() && !isValidTime(time().trim())) return error.set("Time looks off. Use HH:MM, e.g. 14:30.");
    if (endTime().trim() && !isValidTime(endTime().trim())) return error.set("End time looks off. Use HH:MM.");
    const fields: Omit<PlanItem, "id" | "createdAt" | "completedAt" | "status"> = {
      kind: kind(),
      title: title().trim(),
      notes: notes().trim(),
      date: date().trim(),
      time: time().trim() || null,
      endTime: endTime().trim() || null,
      location: location().trim() || null,
      category: category(),
      priority: priority(),
      estimateMin: estimate(),
    };
    if (initial) {
      updateItem(initial.id, fields);
      snackbar.show("Saved.");
    } else {
      addItem(fields);
      snackbar.show(
        kind() === "task" ? "Task added to today." : kind() === "reminder" ? "Reminder set." : "Added to your plan.",
      );
      if (kind() === "reminder") {
        Notifications.requestPermission().catch(() => undefined);
      }
    }
    props.onClose();
  };

  const remove = async () => {
    if (!initial) return;
    if (await confirmDialog({ title: "Delete this?", body: `"${initial.title}" will be removed.`, confirmLabel: "Delete", destructive: true })) {
      deleteItem(initial.id);
      snackbar.show("Deleted.");
      props.onClose();
    }
  };

  const dateChip = (label: string, value: string) => (
    <Chip label={label} selected={date() === value} onPress={() => date.set(value)} />
  );

  return (
    <View class="gap-5 px-5 py-5">
      <Tabs
        tabs={[
          { id: "task", label: "Task", icon: "check-circle" },
          { id: "event", label: "Event", icon: "calendar-blank" },
          { id: "meeting", label: "Meeting", icon: "users" },
          { id: "reminder", label: "Reminder", icon: "alarm" },
        ]}
        value={kind()}
        onChange={(id) => kind.set(id as ItemKind)}
        size="sm"
      />
      <TextField
        label="Title"
        value={title()}
        onChange={(v) => title.set(v)}
        placeholder={kind() === "task" ? "What needs doing?" : kind() === "reminder" ? "Remind me to…" : "What's happening?"}
        returnKeyType="done"
        onSubmit={save}
        testID="composer-title"
      />
      <View class="gap-2">
        <Text class="text-sm font-medium text-foreground">When</Text>
        <View class="flex-row flex-wrap gap-2">
          {dateChip("Today", todayKey())}
          {dateChip("Tomorrow", addDaysKey(todayKey(), 1))}
          {dateChip("In 3 days", addDaysKey(todayKey(), 3))}
          {dateChip("Next week", addDaysKey(todayKey(), 7))}
        </View>
        <TextField value={date()} onChange={(v) => date.set(v)} placeholder="YYYY-MM-DD" keyboardType="number-pad" />
      </View>
      <View class="flex-row gap-3">
        <View class="flex-1">
          <TextField label={kind() === "task" ? "At (optional)" : "Start"} value={time()} onChange={(v) => time.set(v)} placeholder="HH:MM" keyboardType="number-pad" />
        </View>
        <If when={kind() === "event" || kind() === "meeting"}>
          <View class="flex-1">
            <TextField label="Ends" value={endTime()} onChange={(v) => endTime.set(v)} placeholder="HH:MM" keyboardType="number-pad" />
          </View>
        </If>
      </View>
      <If when={kind() === "event" || kind() === "meeting"}>
        <TextField label="Where" value={location()} onChange={(v) => location.set(v)} placeholder="Place or call link" icon="map-pin" />
      </If>
      <View class="gap-2">
        <Text class="text-sm font-medium text-foreground">Category</Text>
        <View class="flex-row flex-wrap gap-2">
          <Each of={CATEGORIES}>
            {(c) => <Chip label={c()} selected={category() === c()} onPress={() => category.set(c())} />}
          </Each>
        </View>
      </View>
      <If when={kind() === "task"}>
        <View class="gap-4">
          <View class="gap-2">
            <Text class="text-sm font-medium text-foreground">Priority</Text>
            <View class="flex-row gap-2">
              <Chip label="Low" selected={priority() === "low"} onPress={() => priority.set("low")} />
              <Chip label="Medium" selected={priority() === "medium"} onPress={() => priority.set("medium")} />
              <Chip label="High" selected={priority() === "high"} onPress={() => priority.set("high")} />
            </View>
          </View>
          <View class="gap-2">
            <Text class="text-sm font-medium text-foreground">Focus time</Text>
            <View class="flex-row flex-wrap gap-2">
              <Chip label="None" selected={estimate() === null} onPress={() => estimate.set(null)} />
              <Each of={[15, 30, 60, 90]}>
                {(m) => <Chip label={`${m()}m`} selected={estimate() === m()} onPress={() => estimate.set(m())} />}
              </Each>
            </View>
          </View>
        </View>
      </If>
      <TextField label="Notes (optional)" value={notes()} onChange={(v) => notes.set(v)} placeholder="Anything worth remembering…" multiline />
      <If when={error()}>
        {(e) => <Text class="text-sm text-destructive">{e()}</Text>}
      </If>
      <View class="flex-row items-center gap-2 pt-1">
        <If when={initial}>
          <Button title="Delete" variant="ghost" size="sm" onPress={remove} />
        </If>
        <View class="flex-1" />
        <Button title="Cancel" variant="ghost" size="md" onPress={props.onClose} />
        <Button title={initial ? "Save changes" : "Add it"} icon="check" onPress={save} />
      </View>
    </View>
  );
}
