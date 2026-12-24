import { signal, Text, View } from "nsh";
import type { JSX, Signal } from "nsh";
import { Button as BaseButton, Input as BaseInput, Menu as BaseMenu, MenuItem as BaseMenuItem, Switch as BaseSwitch, Tab as BaseTab, Tabs as BaseTabs } from "nsh/base";
import { Icon } from "./icons";
import type { IconName } from "./icons";

/* ---------------- Switch ---------------- */

/** Styled switch row: label + description on the left, track on the right. */
export function Switch(props: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <View class="flex-row items-center gap-3">
      <If when={props.label}>
        {(l) => (
          <View class="min-w-0 flex-1">
            <Text class="text-base text-foreground">{l()}</Text>
            <If when={props.description}>
              {(d) => <Text class="text-sm text-muted-foreground">{d()}</Text>}
            </If>
          </View>
        )}
      </If>
      <BaseSwitch
        checked={props.checked}
        disabled={props.disabled}
        accessibilityLabel={props.label ?? "Switch"}
        onChange={(e) => props.onChange(e.checked)}
        trackClass="h-8 w-[52px] rounded-full bg-input p-1 checked:bg-primary disabled:opacity-40"
        trackStyle={{ transitionProperty: "backgroundColor", transitionDuration: 180 }}
        thumbClass="h-6 w-6 rounded-full bg-white shadow checked:translate-x-[20px] disabled:opacity-80"
        thumbStyle={{ transitionProperty: "transform", transitionDuration: 180, transitionTimingFunction: "cubic-bezier(0.3, 1.2, 0.6, 1)" }}
      />
    </View>
  );
}

/* ---------------- Tabs ---------------- */

export interface TabDef {
  id: string;
  label: string;
  icon?: IconName;
}

/** Segmented pill tabs (wraps `nsh/base` Tabs with a travelling pill indicator). */
export function Tabs(props: {
  tabs: TabDef[];
  value: string;
  onChange: (id: string) => void;
  size?: "sm" | "md";
}) {
  return (
    <BaseTabs
      accessibilityLabel="Tabs"
      orientation="horizontal"
      indicatorClass="inset-y-0 rounded-full bg-primary"
      indicatorStyle={{ marginVertical: 3 }}
      class="flex-row rounded-full bg-secondary p-0.5"
    >
      <Each of={props.tabs} key={(t) => t.id}>
        {(tab) => {
          const active = () => props.value === tab().id;
          return (
            <BaseTab
              selected={active()}
              accessibilityLabel={tab().label}
              onPress={() => props.onChange(tab().id)}
              class="flex-1 flex-row items-center justify-center gap-1.5 rounded-full px-3 py-2 active:opacity-70"
            >
              <If when={tab().icon}>
                {(icon) => <Icon name={icon()} size={15} color={active() ? "#ffffff" : "#737373"} />}
              </If>
              <Text class={`font-medium ${props.size === "sm" ? "text-xs" : "text-sm"} ${active() ? "text-primary-foreground" : "text-muted-foreground"}`}>
                {tab().label}
              </Text>
            </BaseTab>
          );
        }}
      </Each>
    </BaseTabs>
  );
}

/* ---------------- Menu ---------------- */

export interface MenuEntry {
  id: string;
  label: string;
  icon?: IconName;
  hint?: string;
  destructive?: boolean;
  checked?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

/** Popup menu anchored to a trigger (bottom sheet on phones, popup on desktop/web). */
export function Menu(props: {
  trigger: JSX.Element;
  items: MenuEntry[];
  label?: string;
}) {
  return (
    <BaseMenu
      accessibilityLabel={props.label ?? "Menu"}
      popupClass="min-w-[220px] rounded-(--radius-xl) bg-popover p-1.5 shadow-lg ring-1 ring-border"
      trigger={props.trigger}
    >
      <Each of={props.items} key={(i) => i.id}>
        {(item) => (
          <BaseMenuItem
            disabled={item().disabled}
            destructive={item().destructive}
            checked={item().checked ?? null}
            accessibilityLabel={item().label}
            onSelect={() => item().onSelect?.()}
            class="flex-row items-center gap-2.5 rounded-lg px-3 py-2.5 active:bg-accent data-destructive:text-destructive"
          >
            <View class="w-5 items-center">
              <If when={item().icon}>
                {(icon) => <Icon name={icon()} size={17} color={item().destructive ? "#dc2626" : "#404040"} />}
              </If>
            </View>
            <Text class={`flex-1 text-[15px] ${item().destructive ? "text-destructive" : "text-popover-foreground"}`}>{item().label}</Text>
            <If when={item().hint}>
              {(h) => <Text class="text-xs text-muted-foreground">{h()}</Text>}
            </If>
            <If when={item().checked}>
              <Icon name="check" size={16} color="#0a0a0a" />
            </If>
          </BaseMenuItem>
        )}
      </Each>
    </BaseMenu>
  );
}

/* ---------------- FAB ---------------- */

export function FAB(props: {
  icon: IconName;
  label?: string;
  extended?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const content = props.extended ? (
    <View class="flex-row items-center gap-2 px-5">
      <Icon name={props.icon} size={20} color="#ffffff" />
      <Text class="text-base font-semibold text-white">{props.label ?? ""}</Text>
    </View>
  ) : (
    <View class="items-center justify-center">
      <Icon name={props.icon} size={22} color="#ffffff" />
    </View>
  );
  return (
    <BaseButton
      onPress={props.onPress}
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? "Action"}
      class={`h-14 items-center justify-center rounded-2xl bg-primary shadow-lg active:bg-primary/85 ${props.extended ? "" : "w-14"}`}
      style={{ boxShadow: "0 10px 24px rgba(0,0,0,0.22)" }}
    >
      {content}
    </BaseButton>
  );
}

/** Absolute bottom-right FAB placement. */
export function FABDock(props: { children: JSX.Element; aboveTabBar?: boolean }) {
  return (
    <View
      class="absolute right-5"
      style={{ bottom: props.aboveTabBar === false ? 20 : 92, pointerEvents: "box-none" }}
    >
      {props.children}
    </View>
  );
}

/* ---------------- Text field ---------------- */

export function TextField(props: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "url" | "number-pad" | "decimal-pad" | "numeric" | "numbers-and-punctuation" | "phone-pad";
  masked?: boolean;
  autoComplete?: string;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  hint?: string;
  error?: string;
  icon?: IconName;
  multiline?: boolean;
  returnKeyType?: "default" | "done" | "go" | "next" | "search" | "send";
  onSubmit?: () => void;
  testID?: string;
}) {
  return (
    <View class="gap-1.5">
      <If when={props.label}>
        {(l) => <Text class="text-sm font-medium text-foreground">{l()}</Text>}
      </If>
      <View
        class={`flex-row items-center gap-2.5 rounded-2xl border bg-background px-4 ${props.error ? "border-destructive" : "border-border focus-within:border-foreground"}`}
        style={{ transitionProperty: "borderColor", transitionDuration: 150 }}
      >
        <If when={props.icon}>
          {(icon) => <Icon name={icon()} size={18} color="#a3a3a3" />}
        </If>
        <BaseInput
          testID={props.testID}
          accessibilityLabel={props.label ?? props.placeholder}
          value={props.value}
          onChange={(e) => props.onChange(e.value)}
          onSubmit={props.onSubmit}
          placeholder={props.placeholder}
          keyboardType={props.keyboardType ?? "default"}
          masked={props.masked}
          autoComplete={props.autoComplete as never}
          autoCapitalize={props.autoCapitalize ?? "none"}
          autoCorrect={false}
          multiline={props.multiline}
          returnKeyType={props.returnKeyType}
          submitBehavior={props.multiline ? "newline" : "submit"}
          class="min-w-0 flex-1 py-3.5 text-base text-foreground placeholder:text-muted-foreground"
          style={{ fontSize: 16 }}
        />
      </View>
      <If when={props.error}>
        {(e) => <Text class="text-sm text-destructive">{e()}</Text>}
      </If>
      <If when={!props.error && props.hint}>
        {(h) => <Text class="text-sm text-muted-foreground">{h()}</Text>}
      </If>
    </View>
  );
}

/* ---------------- Snackbar ---------------- */

interface Snack {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const snacks = signal<Snack[]>([]);
let snackSeq = 0;

export const snackbar = {
  show(message: string, opts?: { actionLabel?: string; onAction?: () => void; timeout?: number }) {
    const id = ++snackSeq;
    snacks.update((list) => [...list.slice(-2), { id, message, actionLabel: opts?.actionLabel, onAction: opts?.onAction }]);
    setTimeout(() => snackbar.dismiss(id), opts?.timeout ?? 4200);
    return id;
  },
  dismiss(id: number) {
    snacks.update((list) => list.filter((s) => s.id !== id));
  },
};

export type SnackSignal = Signal<Snack[]>;

/** Host rendering the snackbar queue (single dark pill, newest at bottom). Mount once at the root. */
export function SnackbarHost() {
  return (
    <View class="absolute inset-x-0 bottom-0 items-center px-5 pb-[calc(env(safe-area-inset-bottom)+20px)]" style={{ pointerEvents: "box-none", zIndex: 60 }}>
      <Each of={snacks()} key={(s) => s.id}>
        {(snack) => (
          <View
            class="mb-2 flex-row items-center gap-3 rounded-2xl bg-foreground py-3 pl-4 pr-3 shadow-lg"
            style={{ maxWidth: 520, boxShadow: "0 12px 32px rgba(0,0,0,0.28)" }}
          >
            <Text class="min-w-0 flex-1 text-sm text-background" style={{ numberOfLines: 3 }}>{snack().message}</Text>
            <If when={snack().actionLabel}>
              {(label) => (
                <Text
                  role="button"
                  accessibilityLabel={label()}
                  onPress={() => {
                    snack().onAction?.();
                    snackbar.dismiss(snack().id);
                  }}
                  class="px-2 py-1 text-sm font-semibold text-background"
                >
                  {label()}
                </Text>
              )}
            </If>
            <View onPress={() => snackbar.dismiss(snack().id)} role="button" accessibilityLabel="Dismiss" class="rounded-full p-1 active:opacity-60">
              <Icon name="x" size={15} color="#fafafa" />
            </View>
          </View>
        )}
      </Each>
    </View>
  );
}
