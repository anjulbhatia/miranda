import AsyncStorage from "@react-native-async-storage/async-storage";
import type { JournalEntry, PlanItem } from "@miranda/shared";
import { addDaysKey, seedData, todayKey } from "@miranda/shared";

/** Same local-first store as the NSH client, backed by AsyncStorage.
 * Storage key and seed are identical, so both apps read the same world. */

export const STORAGE_KEY = "miranda.journal.v1";

export interface JournalState {
  items: PlanItem[];
  entries: JournalEntry[];
}

export async function loadState(): Promise<JournalState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as Partial<JournalState>;
      if (Array.isArray(data.items) && Array.isArray(data.entries)) {
        return { items: data.items, entries: normalizeEntries(data.entries) };
      }
    }
  } catch { /* fall through to seed */ }
  const seed = seedData(new Date());
  const state = { items: seed.items, entries: normalizeEntries(seed.entries) };
  void saveState(state);
  return state;
}

export async function saveState(state: JournalState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* in-memory only for this run */ }
}

function normalizeEntries(list: JournalEntry[]): JournalEntry[] {
  const today = todayKey();
  if (!list.some((e) => e.date === today)) {
    return [{ id: `e-${Date.now()}`, date: today, body: "", mood: 0, createdAt: Date.now(), updatedAt: Date.now() }, ...list];
  }
  return list;
}

let seq = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++seq}`;

export function journalStreak(entries: JournalEntry[]): number {
  const withText = new Set(entries.filter((e) => e.body.trim().length > 0).map((e) => e.date));
  let streak = 0;
  let cursor = todayKey();
  if (!withText.has(cursor)) cursor = addDaysKey(cursor, -1);
  while (withText.has(cursor)) {
    streak++;
    cursor = addDaysKey(cursor, -1);
  }
  return streak;
}
