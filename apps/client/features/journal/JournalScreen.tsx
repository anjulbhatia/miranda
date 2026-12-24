import { computed, Scroll, signal, Text, token, View } from "nsh";
import { MOODS, todayKey, formatLongDate } from "@miranda/shared";
import { Button, Icon, Modal, snackbar } from "@miranda/ui";
import { Input } from "nsh/base";
import { ScreenLayout } from "../shell/ScreenLayout";
import { deleteEntry, entries, entryFor, journalStreak, upsertEntry } from "../../core/store";
import type { JournalEntry } from "@miranda/shared";

const MOOD_COLORS = ["", "#C4744E", "#D9A441", "#7A8FB0", "#2F5D3E", "#8A7CA8"];
const PROMPTS = [
  "What happened today, exactly as it felt?",
  "One thing that surprised you today…",
  "What would you do differently, kindly?",
  "A small win, hiding in plain sight:",
  "What is taking up space in your head?",
];

export function JournalScreen() {
  const today = todayKey();
  const todayEntry = computed(() => entryFor(today));
  const draftBody = signal<string | null>(null); // null = untouched, mirror stored entry
  const draftMood = signal<number | null>(null);
  const editing = signal<JournalEntry | null>(null);

  const body = () => draftBody() ?? todayEntry()?.body ?? "";
  const mood = () => draftMood() ?? todayEntry()?.mood ?? 0;
  const prompt = computed(() => {
    const days = Math.floor(Date.now() / 86400000);
    return PROMPTS[days % PROMPTS.length];
  });

  const past = computed(() =>
    entries()
      .filter((e) => e.date !== today && e.body.trim().length > 0)
      .sort((a, b) => b.date.localeCompare(a.date)),
  );

  const saveToday = () => {
    upsertEntry(today, body(), mood());
    draftBody.set(null);
    draftMood.set(null);
    snackbar.show("Saved to today.");
  };

  const streak = computed(() => journalStreak());

  return (
    <ScreenLayout bare serif title="Journal" subtitle={streak() > 0 ? `${streak()} day streak` : "Start today's page"}>
      <Scroll style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <View class="gap-9 px-5 pb-32 pt-2">
          {/* Today's page — borderless, paper-like */}
          <View class="gap-4">
            <View class="gap-1.5">
              <Text class="font-display text-[22px] italic text-foreground">{formatLongDate(today)}</Text>
              <Text class="text-[15px] italic leading-5 text-muted-foreground">{prompt()}</Text>
            </View>
            <Input
              testID="journal-today-input"
              multiline
              value={body()}
              onChange={({ value }) => draftBody.set(value)}
              placeholder="Write freely. No boxes, no rules…"
              autoCapitalize="sentences"
              class="min-h-[150px] text-foreground placeholder:text-muted-foreground/70"
              style={{ fontSize: 17, lineHeight: 27 }}
            />
            <View class="flex-row items-center gap-2">
              <Text class="pr-1 text-sm text-muted-foreground">Mood</Text>
              <Each of={[1, 2, 3, 4, 5]}>
                {(m) => (
                  <View
                    role="button"
                    accessibilityLabel={`Mood ${MOODS[m()]}`}
                    onPress={() => draftMood.set(mood() === m() ? 0 : m())}
                    class="h-9 w-9 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: mood() === m() ? MOOD_COLORS[m()] : "transparent",
                      borderWidth: mood() === m() ? 0 : 1.5,
                      borderColor: "#DDD8C8",
                    }}
                  >
                    <If when={mood() === m()}>
                      <Icon name="check" size={14} color="#ffffff" />
                    </If>
                  </View>
                )}
              </Each>
              <If when={mood()}>
                {(m) => <Text class="pl-1 text-sm font-medium" style={{ color: MOOD_COLORS[m()] }}>{MOODS[m()]}</Text>}
              </If>
              <View class="flex-1" />
              <Button title="Save entry" icon="check" size="sm" disabled={body().trim().length === 0 && mood() === 0} onPress={saveToday} />
            </View>
          </View>

          {/* Past pages */}
          <If when={past().length > 0}>
            <View class="gap-7">
              <Text class="font-display text-[22px] italic text-foreground">Previous pages</Text>
              <Each of={past()} key={(e) => e.id}>
                {(entry) => (
                  <View role="button" accessibilityLabel={`Entry from ${formatLongDate(entry().date)}`} onPress={() => editing.set(entry())} class="gap-2 active:opacity-70">
                    <View class="flex-row items-center gap-2.5">
                      <Text class="font-display text-lg italic text-foreground">{formatLongDate(entry().date)}</Text>
                      <If when={entry().mood}>
                        {(m) => (
                          <View class="flex-row items-center gap-1.5 rounded-full px-2.5 py-1" style={{ backgroundColor: `${MOOD_COLORS[m()]}22` }}>
                            <View class="h-2 w-2 rounded-full" style={{ backgroundColor: MOOD_COLORS[m()] }} />
                            <Text class="text-[11px] font-semibold" style={{ color: MOOD_COLORS[m()] }}>{MOODS[m()]}</Text>
                          </View>
                        )}
                      </If>
                    </View>
                    <Text class="text-[15px] leading-6 text-foreground/80" style={{ numberOfLines: 4 }}>{entry().body}</Text>
                  </View>
                )}
              </Each>
            </View>
          </If>

          <If when={past().length === 0}>
            <Text class="text-[15px] leading-6 text-muted-foreground">
              Nothing written yet. Today's page is above — a few honest lines beat a perfect archive.
            </Text>
          </If>
        </View>
      </Scroll>

      <Modal
        open={editing() !== null}
        onOpenChange={(o) => { if (!o) editing.set(null); }}
        title={editing() ? formatLongDate(editing()!.date) : ""}
      >
        <If when={editing()}>
          {(e) => (
            <EntryEditor
              entry={e()}
              onCancel={() => editing.set(null)}
              onDelete={() => { deleteEntry(e().id); snackbar.show("Page torn out."); editing.set(null); }}
              onSave={(body, mood) => { upsertEntry(e().date, body, mood); snackbar.show("Saved."); editing.set(null); }}
            />
          )}
        </If>
      </Modal>
    </ScreenLayout>
  );
}

function EntryEditor(props: { entry: JournalEntry; onCancel: () => void; onDelete: () => void; onSave: (body: string, mood: number) => void }) {
  const body = signal(props.entry.body);
  const mood = signal(props.entry.mood);
  return (
    <View class="gap-5 px-5 py-5">
      <Input
        multiline
        value={body()}
        onChange={({ value }) => body.set(value)}
        placeholder="Write freely"
        class="min-h-[220px] text-foreground placeholder:text-muted-foreground/70"
        style={{ fontSize: 17, lineHeight: 27 }}
      />
      <View class="flex-row items-center gap-2">
        <Text class="pr-1 text-sm text-muted-foreground">Mood</Text>
        <Each of={[1, 2, 3, 4, 5]}>
          {(m) => (
            <View
              role="button"
              accessibilityLabel={`Mood ${MOODS[m()]}`}
              onPress={() => mood.set(mood() === m() ? 0 : m())}
              class="h-9 w-9 items-center justify-center rounded-full"
              style={{
                backgroundColor: mood() === m() ? MOOD_COLORS[m()] : "transparent",
                borderWidth: mood() === m() ? 0 : 1.5,
                borderColor: token("border"),
              }}
            >
              <If when={mood() === m()}>
                <Icon name="check" size={14} color="#ffffff" />
              </If>
            </View>
          )}
        </Each>
        <If when={mood()}>
          {(m) => <Text class="pl-1 text-sm font-medium" style={{ color: MOOD_COLORS[m()] }}>{MOODS[m()]}</Text>}
        </If>
      </View>
      <View class="flex-row items-center gap-2 pt-1">
        <Button title="Delete" variant="ghost" size="sm" onPress={props.onDelete} />
        <View class="flex-1" />
        <Button title="Cancel" variant="ghost" onPress={props.onCancel} />
        <Button title="Save" icon="check" onPress={() => props.onSave(body(), mood())} />
      </View>
    </View>
  );
}