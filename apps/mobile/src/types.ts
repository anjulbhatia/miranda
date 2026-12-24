import type { ItemKind, JournalEntry, PlanItem, Priority } from "@miranda/shared";
import type { Palette } from "./theme";

export interface ItemDraft {
  kind: ItemKind;
  title: string;
  notes: string;
  date: string;
  time: string | null;
  endTime: string | null;
  location: string | null;
  category: string;
  priority: Priority;
  estimateMin: number | null;
}

export interface AppApi {
  palette: Palette;
  addItem: (draft: ItemDraft) => void;
  updateItem: (id: string, draft: ItemDraft) => void;
  deleteItem: (id: string) => void;
  toggleTask: (id: string) => void;
  upsertEntry: (date: string, body: string, mood: number) => void;
  deleteEntry: (id: string) => void;
}

export type { JournalEntry, PlanItem };
