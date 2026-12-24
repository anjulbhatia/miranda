import { signal } from "nsh";
import { Storage } from "nsh";
import type { JournalEntry, PlanItem } from "@miranda/shared";
import { addDaysKey, seedData, todayKey } from "@miranda/shared";

/** Local-first store. Everything persists to NSH Storage (device-local on every
 * platform, localStorage on web) — no account, no server. Seeded once, then yours. */

const KEY = "miranda.journal.v1";

export const items = signal<PlanItem[]>([]);
export const entries = signal<JournalEntry[]>([]);
export const loaded = signal(false);

let saveTimer: ReturnType<typeof setTimeout> | undefined;

export function persist(): void {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    Storage.setItem(KEY, JSON.stringify({ items: items(), entries: entries() })).catch(() => {
      /* storage unavailable (rare): data lives in memory for this run */
    });
  }, 120);
}

export async function loadStore(): Promise<void> {
  if (loaded()) return;
  try {
    const raw = await Storage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw) as { items?: PlanItem[]; entries?: JournalEntry[] };
      if (Array.isArray(data.items) && Array.isArray(data.entries)) {
        items.set(data.items);
        entries.set(normalizeEntries(data.entries));
        loaded.set(true);
        return;
      }
    }
  } catch { /* fall through to seed */ }
  const seed = seedData(new Date());
  items.set(seed.items);
  entries.set(normalizeEntries(seed.entries));
  loaded.set(true);
  persist();
}

/** Guarantees an entry row exists for today (the journal always has a page for today). */
function normalizeEntries(list: JournalEntry[]): JournalEntry[] {
  const today = todayKey();
  if (!list.some((e) => e.date === today)) {
    return [{ id: `e-${Date.now()}`, date: today, body: "", mood: 0, createdAt: Date.now(), updatedAt: Date.now() }, ...list];
  }
  return list;
}

let seq = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++seq}`;

/* ---------------- items ---------------- */

export function addItem(item: Omit<PlanItem, "id" | "createdAt" | "completedAt" | "status"> & { status?: PlanItem["status"] }): PlanItem {
  const created: PlanItem = {
    ...item,
    id: newId("i"),
    status: item.status ?? "todo",
    createdAt: Date.now(),
    completedAt: item.status === "done" ? Date.now() : null,
  };
  items.update((list) => [...list, created]);
  persist();
  return created;
}

export function updateItem(id: string, patch: Partial<PlanItem>): void {
  items.update((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  persist();
}

export function toggleTask(id: string): void {
  items.update((list) =>
    list.map((i) => {
      if (i.id !== id) return i;
      const done = i.status !== "done";
      return { ...i, status: done ? "done" : "todo", completedAt: done ? Date.now() : null };
    }),
  );
  persist();
}

export function deleteItem(id: string): void {
  items.update((list) => list.filter((i) => i.id !== id));
  persist();
}

/* ---------------- journal ---------------- */

export function upsertEntry(date: string, body: string, mood: number): JournalEntry {
  const existing = entries().find((e) => e.date === date);
  if (existing) {
    const updated = { ...existing, body, mood, updatedAt: Date.now() };
    entries.update((list) => list.map((e) => (e.id === existing.id ? updated : e)));
    persist();
    return updated;
  }
  const created: JournalEntry = { id: newId("e"), date, body, mood, createdAt: Date.now(), updatedAt: Date.now() };
  entries.update((list) => [created, ...list]);
  persist();
  return created;
}

export function deleteEntry(id: string): void {
  entries.update((list) => list.filter((e) => e.id !== id));
  persist();
}

export function entryFor(date: string): JournalEntry | undefined {
  return entries().find((e) => e.date === date);
}

/** Consecutive days with a written entry, ending today (or yesterday if today is blank). */
export function journalStreak(): number {
  const withText = new Set(entries().filter((e) => e.body.trim().length > 0).map((e) => e.date));
  let streak = 0;
  let cursor = todayKey();
  if (!withText.has(cursor)) cursor = addDaysKey(cursor, -1);
  while (withText.has(cursor)) {
    streak++;
    cursor = addDaysKey(cursor, -1);
  }
  return streak;
}

