import { signal } from "nsh";

export type TabId = "today" | "journal" | "stats";

/** Selected tab. Tab pages stay mounted (state + scroll kept), inactive ones hidden. */
export const activeTab = signal<TabId>("today");

export function goTab(tab: TabId): void {
  activeTab.set(tab);
}
