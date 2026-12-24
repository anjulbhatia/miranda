/** Shared domain for Miranda — a daily journal + productivity app.
 * Local-first: everything lives on the device (NSH Storage). No accounts. */

export type ItemKind = "task" | "event" | "meeting" | "reminder";
export type Priority = "low" | "medium" | "high";

export interface PlanItem {
  id: string;
  kind: ItemKind;
  title: string;
  notes: string;
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  /** "HH:MM" 24h, or null for untimed. */
  time: string | null;
  endTime: string | null;
  location: string | null;
  category: string;
  priority: Priority;
  estimateMin: number | null;
  status: "todo" | "done";
  createdAt: number;
  completedAt: number | null;
}

export interface JournalEntry {
  id: string;
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  body: string;
  /** 0 = unset, 1..5 = Rough … Bright. */
  mood: number;
  createdAt: number;
  updatedAt: number;
}

export const CATEGORIES = ["Life", "Work", "Health", "Learning", "Home", "People"] as const;
export const MOODS = ["", "Rough", "Low", "Okay", "Good", "Bright"] as const;

/* ---------------- date helpers (local time, no libraries) ---------------- */

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayKey(now = new Date()): string {
  return toDateKey(now);
}

/** Parse at local noon so DST never shifts the day. */
export function parseDateKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function addDaysKey(key: string, days: number): string {
  const d = parseDateKey(key) ?? new Date();
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

/** Monday-first weekday index (Mon=0 … Sun=6). */
export function weekdayIndex(key: string): number {
  const d = parseDateKey(key);
  if (!d) return 0;
  return (d.getDay() + 6) % 7;
}

export function formatLongDate(key: string): string {
  const d = parseDateKey(key);
  if (!d) return key;
  return `${WEEKDAYS[weekdayIndex(key)]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function formatShortDate(key: string): string {
  const d = parseDateKey(key);
  if (!d) return key;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function relativeDayLabel(key: string, today: string): string {
  if (key === today) return "Today";
  if (key === addDaysKey(today, 1)) return "Tomorrow";
  if (key === addDaysKey(today, -1)) return "Yesterday";
  return formatShortDate(key);
}

export function isValidTime(t: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
}

/* ---------------- seed (first launch, relative to today) ---------------- */

let seedSeq = 0;
const sid = (p: string) => `${p}-seed-${++seedSeq}`;

export function seedData(now = new Date()): { items: PlanItem[]; entries: JournalEntry[] } {
  seedSeq = 0;
  const today = todayKey(now);
  const at = (daysAgo: number, hour: number, min = 0): number => {
    const d = parseDateKey(addDaysKey(today, -daysAgo)) ?? now;
    d.setHours(hour, min, 0, 0);
    return d.getTime();
  };
  const item = (partial: Partial<PlanItem> & Pick<PlanItem, "kind" | "title" | "date">): PlanItem => ({
    id: sid("i"),
    notes: "",
    time: null,
    endTime: null,
    location: null,
    category: "Life",
    priority: "medium",
    estimateMin: null,
    status: "todo",
    createdAt: at(0, 8),
    completedAt: null,
    ...partial,
  });

  const items: PlanItem[] = [
    // Overdue + today
    item({ kind: "task", title: "Book the dentist", date: addDaysKey(today, -1), priority: "high", category: "Health", estimateMin: 15 }),
    item({ kind: "task", title: "Review the draft plan", date: today, time: "09:00", priority: "high", category: "Work", estimateMin: 45 }),
    item({ kind: "task", title: "Thirty minutes of reading", date: today, category: "Learning", estimateMin: 30 }),
    item({ kind: "task", title: "Water the plants", date: today, category: "Home", estimateMin: 15 }),
    item({ kind: "reminder", title: "Take medication", date: today, time: "08:30", category: "Health" }),
    item({ kind: "event", title: "Morning pages by the window", date: today, time: "07:30", endTime: "08:00", category: "Life" }),
    item({ kind: "meeting", title: "Design review", date: today, time: "14:00", endTime: "15:00", location: "Studio North", category: "Work" }),
    // Done today
    item({ kind: "task", title: "Reply to Sam", date: today, category: "People", estimateMin: 15, status: "done", completedAt: at(0, 9, 20) }),
    // Tomorrow+
    item({ kind: "task", title: "Prepare slides for Friday", date: addDaysKey(today, 1), priority: "high", category: "Work", estimateMin: 90 }),
    item({ kind: "meeting", title: "Coffee with Mara", date: addDaysKey(today, 1), time: "11:00", endTime: "11:45", location: "Harbour Café", category: "People" }),
    item({ kind: "event", title: "Gallery opening", date: addDaysKey(today, 2), time: "18:00", endTime: "20:00", location: "North Gallery", category: "Life" }),
    item({ kind: "reminder", title: "Submit expense report", date: addDaysKey(today, 1), time: "09:00", category: "Work" }),
    item({ kind: "task", title: "Long walk, no phone", date: addDaysKey(today, 3), category: "Health", estimateMin: 60, priority: "low" }),
  ];

  // Two weeks of history so Stats has a real shape on first launch.
  const donePerDay = [2, 0, 3, 4, 1, 0, 2, 5, 3, 2, 4, 6, 3, 2];
  const cats = ["Work", "Life", "Health", "Learning", "Home", "People"];
  donePerDay.forEach((count, agoIdx) => {
    const daysAgo = 13 - agoIdx;
    for (let i = 0; i < count; i++) {
      items.push(
        item({
          kind: "task",
          title: `Finished task ${daysAgo}d ago #${i + 1}`,
          date: addDaysKey(today, -daysAgo),
          category: cats[(agoIdx + i) % cats.length],
          estimateMin: 30,
          status: "done",
          completedAt: at(daysAgo, 10 + i),
          createdAt: at(daysAgo + 1, 9),
        }),
      );
    }
    // One planned-but-open task most days, for the planned line.
    if (agoIdx % 2 === 0) {
      items.push(item({ kind: "task", title: `Open thread ${daysAgo}d ago`, date: addDaysKey(today, -daysAgo), category: "Work", estimateMin: 45 }));
    }
  });

  const entries: JournalEntry[] = [
    { id: sid("e"), date: today, body: "", mood: 0, createdAt: at(0, 8), updatedAt: at(0, 8) },
    { id: sid("e"), date: addDaysKey(today, -1), body: "Slow morning. The light in the kitchen did most of the talking. One good decision: said no to the extra meeting and nothing broke.", mood: 4, createdAt: at(1, 21), updatedAt: at(1, 21) },
    { id: sid("e"), date: addDaysKey(today, -2), body: "Finished the draft earlier than expected. Walked it off instead of refreshing messages.", mood: 5, createdAt: at(2, 22), updatedAt: at(2, 22) },
    { id: sid("e"), date: addDaysKey(today, -3), body: "Flat day. Everything felt like admin. Tomorrow: protect the first hour, phone in another room.", mood: 2, createdAt: at(3, 23), updatedAt: at(3, 23) },
    { id: sid("e"), date: addDaysKey(today, -4), body: "Coffee with an old friend turned into the best idea of the week. Written down before it evaporates.", mood: 4, createdAt: at(4, 20), updatedAt: at(4, 20) },
  ];

  return { items, entries };
}
