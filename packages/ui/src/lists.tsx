import { List as NSHList, Text, View } from "nsh";
import type { JSX } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Icon } from "./icons";
import type { IconName } from "./icons";
import { Avatar, Separator } from "./primitives";

/** Virtualized list (NSH List) with Miranda defaults: key by `id`, 64pt rows. */
export function VirtualList<T extends { id: string }>(props: {
  items: readonly T[];
  estimatedItemSize?: number;
  onEndReached?: () => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  header?: JSX.Element;
  footer?: JSX.Element;
  empty?: JSX.Element;
  inverted?: boolean;
  alignment?: "top" | "bottom";
  children: (item: () => T, index: () => number) => JSX.Element;
  style?: JSX.Element extends never ? never : Record<string, unknown>;
}) {
  return (
    <NSHList
      each={props.items}
      keyExtractor={(item) => item.id}
      estimatedItemSize={props.estimatedItemSize ?? 64}
      onLoadMore={props.onEndReached}
      refreshing={props.refreshing}
      onRefresh={props.onRefresh}
      header={props.header}
      footer={props.footer}
      empty={props.empty}
      inverted={props.inverted}
      alignment={props.alignment}
      style={{ flex: 1 }}
    >
      {props.children as never}
    </NSHList>
  );
}

/** Grouped section: small caps label + card surface for rows. */
export function ListSection(props: { title?: string; children: JSX.Element }) {
  return (
    <View class="gap-2">
      <If when={props.title}>
        {(t) => <Text class="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t()}</Text>}
      </If>
      <View class="overflow-hidden rounded-(--radius-xl) border border-border bg-card">{props.children}</View>
    </View>
  );
}

export function ListRow(props: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  avatarName?: string;
  online?: boolean | null;
  trailing?: JSX.Element;
  showChevron?: boolean;
  disabled?: boolean;
  divider?: boolean;
  onPress?: () => void;
  children?: JSX.Element;
}) {
  return (
    <>
      <View
        onPress={props.disabled ? undefined : props.onPress}
        role={props.onPress ? "button" : undefined}
        accessibilityLabel={props.title}
        class="flex-row items-center gap-3 px-4 py-3 active:bg-accent"
      >
        <If when={props.avatarName}>
          {(name) => <Avatar name={name()} online={props.online} size={42} />}
        </If>
        <If when={props.icon}>
          {(icon) => (
            <View class="h-[42px] w-[42px] items-center justify-center rounded-full bg-secondary">
              <Icon name={icon()} size={19} color="#0a0a0a" />
            </View>
          )}
        </If>
        <View class="min-w-0 flex-1">
          <Text class="text-base text-foreground" style={{ numberOfLines: 1 }}>{props.title}</Text>
          <If when={props.subtitle}>
            {(s) => <Text class="text-sm text-muted-foreground" style={{ numberOfLines: 1 }}>{s()}</Text>}
          </If>
          {props.children}
        </View>
        {props.trailing}
        <If when={props.showChevron}>
          <Icon name="caret-right" size={15} color="#a3a3a3" />
        </If>
      </View>
      <If when={props.divider}>
        <Separator inset={16} />
      </If>
    </>
  );
}

/** Conversation row used by the inbox: avatar, title, last message, time + unread badge. */
export function ConversationRow(props: {
  title: string;
  preview: string;
  time: string;
  unread: number;
  online?: boolean;
  group?: boolean;
  onPress: () => void;
}) {
  return (
    <BaseButton onPress={props.onPress} accessibilityLabel={`Conversation with ${props.title}`} class="flex-row items-center gap-3.5 px-5 py-3.5 active:bg-accent">
      <Avatar name={props.title} size={52} online={props.online ?? null} />
      <View class="min-w-0 flex-1 gap-0.5">
        <View class="flex-row items-baseline gap-2">
          <Text class="min-w-0 flex-1 text-base font-semibold text-foreground" style={{ numberOfLines: 1 }}>{props.title}</Text>
          <Text class={`text-xs ${props.unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{props.time}</Text>
        </View>
        <View class="flex-row items-center gap-2">
          <Text class={`min-w-0 flex-1 text-sm ${props.unread > 0 ? "font-medium text-foreground" : "text-muted-foreground"}`} style={{ numberOfLines: 1 }}>
            {props.preview}
          </Text>
          <If when={props.unread > 0}>
            <View class="h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5">
              <Text class="text-[11px] font-bold text-primary-foreground">{props.unread}</Text>
            </View>
          </If>
        </View>
      </View>
    </BaseButton>
  );
}
