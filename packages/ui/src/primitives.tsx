import { Text, View } from "nsh";
import type { JSX } from "nsh";
import { Avatar as BaseAvatar, Button as BaseButton } from "nsh/base";
import type { ImageAsset } from "nsh";
import { Icon } from "./icons";
import type { IconName } from "./icons";

/* ---------------- Button ---------------- */

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

const BUTTON_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-primary active:bg-primary/85",
  secondary: "bg-secondary active:bg-accent",
  outline: "border border-border bg-background active:bg-accent",
  ghost: "bg-transparent active:bg-accent",
  destructive: "bg-destructive active:bg-destructive/85",
};
const BUTTON_TEXT: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  secondary: "text-secondary-foreground",
  outline: "text-foreground",
  ghost: "text-foreground",
  destructive: "text-destructive-foreground",
};
const BUTTON_PAD: Record<ButtonSize, string> = { sm: "px-3.5 py-2", md: "px-5 py-3", lg: "px-6 py-4" };
const BUTTON_TEXT_SIZE: Record<ButtonSize, string> = { sm: "text-sm", md: "text-base", lg: "text-base" };

export function Button(props: {
  title?: string;
  icon?: IconName;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  busy?: boolean;
  onPress?: () => void;
  children?: JSX.Element;
  class?: string;
  accessibilityLabel?: string;
}) {
  const variant = props.variant ?? "primary";
  const size = props.size ?? "md";
  const iconColor = variant === "primary" ? "#ffffff" : variant === "destructive" ? "#ffffff" : "#0a0a0a";
  return (
    <BaseButton
      disabled={props.disabled}
      busy={props.busy}
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      onPress={props.onPress}
      class={`flex-row items-center justify-center gap-2 rounded-full ${BUTTON_PAD[size]} ${BUTTON_CLASS[variant]} disabled:opacity-40 ${props.class ?? ""}`}
    >
      <If when={props.icon}>
        {(icon) => <Icon name={icon()} size={size === "sm" ? 16 : 18} color={iconColor} />}
      </If>
      <If when={props.children}>
        {(c) => <>{c()}</>}
      </If>
      <If when={props.title}>
        {(t) => <Text class={`font-semibold ${BUTTON_TEXT_SIZE[size]} ${BUTTON_TEXT[variant]}`}>{t()}</Text>}
      </If>
    </BaseButton>
  );
}

/** Circular icon-only press target (app bar actions, toolbar buttons). */
export function IconButton(props: {
  icon: IconName;
  label: string;
  size?: number;
  badge?: string;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const size = props.size ?? 40;
  return (
    <BaseButton
      disabled={props.disabled}
      accessibilityLabel={props.label}
      onPress={props.onPress}
      class="items-center justify-center rounded-full active:bg-accent disabled:opacity-40"
      style={{ width: size, height: size }}
    >
      <Icon name={props.icon} size={20} color="#0a0a0a" />
      <If when={props.badge}>
        {(b) => (
          <View class="absolute right-0.5 top-0.5" style={{ pointerEvents: "none" }}>
            <Badge count={b()} />
          </View>
        )}
      </If>
    </BaseButton>
  );
}

/* ---------------- Badge / Chip ---------------- */

export function Badge(props: { count?: string | number; dot?: boolean; tone?: "primary" | "destructive" | "muted" }) {
  const tone = props.tone ?? "destructive";
  const bg = tone === "destructive" ? "bg-destructive" : tone === "primary" ? "bg-primary" : "bg-muted-foreground";
  const label = props.dot ? "" : String(props.count ?? "");
  const visible = props.dot ? true : label.length > 0;
  return (
    <If when={visible}>
      <View
        class={`items-center justify-center rounded-full ${bg} ${props.dot ? "h-2.5 w-2.5" : "min-w-5 px-1.5 py-0.5"}`}
        style={{ borderWidth: 1.5, borderColor: "#ffffff" }}
      >
        <If when={!props.dot}>
          <Text class="text-center text-[10px] font-bold leading-3 text-white">{label}</Text>
        </If>
      </View>
    </If>
  );
}

export function Chip(props: { label: string; selected?: boolean; disabled?: boolean; onPress?: () => void }) {
  return (
    <BaseButton
      disabled={props.disabled}
      selected={props.selected}
      onPress={props.onPress}
      class={`rounded-full px-3.5 py-2 active:opacity-80 disabled:opacity-40 ${props.selected ? "bg-primary" : "bg-secondary"}`}
    >
      <Text class={`text-sm font-medium ${props.selected ? "text-primary-foreground" : "text-foreground"}`}>{props.label}</Text>
    </BaseButton>
  );
}

/* ---------------- Avatar ---------------- */

export function Avatar(props: {
  name: string;
  src?: string | ImageAsset;
  size?: number;
  online?: boolean | null;
  accessibilityLabel?: string;
}) {
  const size = props.size ?? 44;
  return (
    <View style={{ width: size, height: size }}>
      <BaseAvatar
        name={props.name}
        src={props.src ?? null}
        accessibilityLabel={props.accessibilityLabel ?? props.name}
        fallbackClass="items-center justify-center bg-secondary"
        imageClass="rounded-full"
        class="rounded-full"
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
      <If when={props.online}>
        <View
          class="absolute bottom-0 right-0 rounded-full bg-emerald-500"
          style={{ width: Math.max(10, size * 0.28), height: Math.max(10, size * 0.28), borderWidth: 2, borderColor: "#ffffff" }}
        />
      </If>
    </View>
  );
}

/* ---------------- Misc ---------------- */

export function Separator(props: { inset?: number }) {
  return <View class="h-px bg-border" style={{ marginLeft: props.inset ?? 0 }} />;
}

/** Quiet inline spinner: three dots pulsing (native keyframe `pulse` per dot, staggered by delay prop absence). */
export function Spinner(props: { label?: string }) {
  return (
    <View class="flex-row items-center gap-2">
      <View class="h-2 w-2 rounded-full bg-muted-foreground" style={{ animationName: "pulse", animationDuration: 900, animationIterationCount: "infinite" }} />
      <View class="h-2 w-2 rounded-full bg-muted-foreground" style={{ animationName: "pulse", animationDuration: 900, animationIterationCount: "infinite", animationDelay: 150 }} />
      <View class="h-2 w-2 rounded-full bg-muted-foreground" style={{ animationName: "pulse", animationDuration: 900, animationIterationCount: "infinite", animationDelay: 300 }} />
      <If when={props.label}>
        {(l) => <Text class="text-sm text-muted-foreground">{l()}</Text>}
      </If>
    </View>
  );
}

export function EmptyState(props: { icon: IconName; title: string; body?: string; children?: JSX.Element }) {
  return (
    <View class="flex-1 items-center justify-center gap-3 px-10 py-16">
      <View class="h-16 w-16 items-center justify-center rounded-full bg-secondary">
        <Icon name={props.icon} size={28} color="#737373" />
      </View>
      <Text class="text-center text-lg font-semibold text-foreground">{props.title}</Text>
      <If when={props.body}>
        {(b) => <Text class="text-center text-sm leading-5 text-muted-foreground">{b()}</Text>}
      </If>
      {props.children}
    </View>
  );
}
