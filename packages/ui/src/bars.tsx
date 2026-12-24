import { safeAreaInsets, Text, token, View } from "nsh";
import type { JSX } from "nsh";
import { Toolbar as BaseToolbar } from "nsh/base";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { Badge, IconButton } from "./primitives";

/* ---------------- AppBar ---------------- */

/** Top app bar drawn by the app: on phones the system header is hidden (`headerVisible={false}`)
 * and this is the header; on desktop/web it fills NavPage's `header` slot.
 * Borderless and airy by default; `serif` swaps the title to the display serif
 * (journal-style pages), `large` scales it up. */
export function AppBar(props: {
  title: string;
  subtitle?: string;
  large?: boolean;
  serif?: boolean;
  onBack?: () => void;
  leading?: JSX.Element;
  trailing?: JSX.Element;
  children?: JSX.Element;
}) {
  return (
    <View class="bg-background">
      <View class="flex-row items-center gap-1 px-4 pb-1.5 pt-[calc(env(safe-area-inset-top)+10px)]">
        <If when={props.onBack}>
          {(back) => (
            <IconButton icon="arrow-left" label="Back" onPress={() => back()()} />
          )}
        </If>
        <If when={props.leading}>{(l) => <>{l()}</>}</If>
        <View class="min-w-0 flex-1 px-1">
          <Text
            class={`text-foreground ${props.serif ? "font-display italic" : "font-semibold"} ${props.large ? "text-[26px] leading-8" : props.serif ? "text-[22px] leading-6" : "text-[17px]"}`}
            style={{ numberOfLines: 1 }}
          >
            {props.title}
          </Text>
          <If when={props.subtitle}>
            {(s) => <Text class="pt-0.5 text-xs text-muted-foreground" style={{ numberOfLines: 1 }}>{s()}</Text>}
          </If>
        </View>
        {props.trailing}
      </View>
      {props.children}
    </View>
  );
}

/** Trailing cluster for AppBar: a row of icon buttons. */
export function AppBarActions(props: { children: JSX.Element }) {
  return <View class="flex-row items-center gap-0.5">{props.children}</View>;
}

/* ---------------- NavigationBar (bottom tabs) ---------------- */

export interface NavTab {
  id: string;
  title: string;
  icon: IconName;
  badge?: string;
}

/** Floating bottom navigation bar: a pill that hovers above content (margins on
 * every side, soft shadow, frosted background), selected tab gets a filled pill
 * behind its icon. Absolute-positioned — it overlays content, so screens keep
 * bottom padding. On iOS the shell uses the system TabBar instead (see AppShell). */
export function NavigationBar(props: {
  tabs: NavTab[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View
      class="absolute inset-x-4"
      style={{
        bottom: 14 + safeAreaInsets()().bottom,
        pointerEvents: "box-none",
        zIndex: 40,
      }}
    >
      <View
        class="flex-row items-center rounded-full border border-border bg-background/95 p-1.5"
        style={{
          boxShadow: "0 18px 44px rgba(0,0,0,0.16), 0 2px 8px rgba(0,0,0,0.08)",
          backdropFilter: "blur(16px)",
        }}
      >
        <Each of={props.tabs} key={(t) => t.id}>
          {(tab) => {
            const isActive = () => props.selected === tab().id;
            return (
              <View
                role="tab"
                accessibilityLabel={tab().title}
                accessibilityState={{ selected: isActive() }}
                onPress={() => props.onSelect(tab().id)}
                class="flex-1 items-center rounded-full py-2 active:opacity-70"
                style={{
                  backgroundColor: isActive() ? token("accent") : "transparent",
                  transitionProperty: "backgroundColor",
                  transitionDuration: 180,
                }}
              >
                <View>
                  <Icon name={tab().icon} size={22} color={isActive() ? token("foreground") : token("muted-foreground")} />
                  <If when={tab().badge}>
                    {(b) => (
                      <View class="absolute -right-2.5 -top-1.5" style={{ pointerEvents: "none" }}>
                        <Badge count={b()} />
                      </View>
                    )}
                  </If>
                </View>
                <Text class={`pt-0.5 text-[10px] ${isActive() ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  {tab().title}
                </Text>
              </View>
            );
          }}
        </Each>
      </View>
    </View>
  );
}

/* ---------------- Toolbar ---------------- */

/** Styled toolbar wrapping `nsh/base` Toolbar (one keyboard stop, arrow-key travel). */
export function Toolbar(props: {
  label: string;
  children: JSX.Element;
  class?: string;
}) {
  return (
    <BaseToolbar
      accessibilityLabel={props.label}
      class={`flex-row items-center gap-1 ${props.class ?? ""}`}
    >
      {props.children}
    </BaseToolbar>
  );
}

export function ToolbarSpacer() {
  return <View class="flex-1" />;
}

export function ToolbarLabel(props: { text: string }) {
  return <Text class="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{props.text}</Text>;
}

/** Small icon inside a Toolbar/Menu trigger with a check slot. */
export function MenuGlyph(props: { icon?: IconName; checked?: boolean }) {
  if (!props.icon && props.checked === undefined) return null;
  return (
    <View class="w-6 items-center">
      <If when={props.icon}>
        {(icon) => <Icon name={icon()} size={18} color="#404040" />}
      </If>
    </View>
  );
}
