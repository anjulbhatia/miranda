import { View } from "nsh";
import { NavigationBar } from "@miranda/ui";
import type { NavTab } from "@miranda/ui";
import { activeTab, goTab } from "../../core/router";
import type { TabId } from "../../core/router";
import { TodayScreen } from "../today/TodayScreen";
import { JournalScreen } from "../journal/JournalScreen";
import { StatsScreen } from "../stats/StatsScreen";

const TABS: NavTab[] = [
  { id: "today", title: "Today", icon: "sun" },
  { id: "journal", title: "Journal", icon: "notebook" },
  { id: "stats", title: "Stats", icon: "chart-bar" },
];

/** Floating pill over three kept-mounted pages (Today / Journal / Stats). */
function TabsPage() {
  const tabStyle = (id: TabId) => ({ display: activeTab() === id ? ("flex" as const) : ("none" as const), flex: 1 });
  return (
      <View class="flex-1 bg-background">
        <View style={tabStyle("today")}><TodayScreen /></View>
        <View style={tabStyle("journal")}><JournalScreen /></View>
        <View style={tabStyle("stats")}><StatsScreen /></View>
        <NavigationBar tabs={TABS} selected={activeTab()} onSelect={(id) => goTab(id as TabId)} />
      </View>
  );
}

export function AppShell() {
  return <TabsPage />;
}
