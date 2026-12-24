import { Text, View } from "nsh";
import type { Accessor, JSX } from "nsh";
import { AlertDialog, Dialog as BaseDialog, Sheet as BaseSheet, type SheetDetent } from "nsh/base";
import { Button, Separator } from "./primitives";
import { Icon } from "./icons";
import type { IconName } from "./icons";

/* ---------------- Dialog ---------------- */

/** Centred modal dialog over a backdrop (wraps `nsh/base` Dialog). Controlled by `open`. */
export function Dialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  body?: string;
  children?: JSX.Element;
  actions?: JSX.Element;
  testID?: string;
}) {
  return (
    <BaseDialog
      open={props.open}
      animation="fade"
      backdropClass="bg-black/40"
      class="m-auto w-[86%] max-w-[360px] gap-2 rounded-(--radius-xl) bg-popover p-6"
      onOpenChange={(e) => props.onOpenChange(e.open)}
      testID={props.testID}
    >
      <If when={props.title}>
        {(t) => <Text class="text-lg font-semibold text-popover-foreground">{t()}</Text>}
      </If>
      <If when={props.body}>
        {(b) => <Text class="text-sm leading-5 text-muted-foreground">{b()}</Text>}
      </If>
      {props.children}
      <If when={props.actions}>
        {(a) => <View class="mt-3 flex-row justify-end gap-2">{a()}</View>}
      </If>
    </BaseDialog>
  );
}

/** Imperative confirm using the platform alert (AlertDialog). Resolves true when confirmed. */
export async function confirmDialog(opts: {
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}): Promise<boolean> {
  const { action } = await AlertDialog.show({
    title: opts.title,
    description: opts.body ?? null,
    actions: [
      { label: opts.cancelLabel ?? "Cancel", role: "cancel", id: "cancel" },
      {
        label: opts.confirmLabel ?? "Confirm",
        role: opts.destructive ? "destructive" : "default",
        id: "confirm",
      },
    ],
  });
  return action === "confirm";
}

/* ---------------- Modal (full-height sheet dialog) ---------------- */

/** Large modal: a Dialog whose popup fills most of the screen (compose/edit flows). */
export function Modal(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  children?: JSX.Element;
  footer?: JSX.Element;
}) {
  return (
    <BaseDialog
      open={props.open}
      animation="slide"
      backdropClass="bg-black/40"
      class="m-auto h-[86%] w-[92%] max-w-[560px] rounded-(--radius-xl) bg-background"
      onOpenChange={(e) => props.onOpenChange(e.open)}
    >
      <View class="flex-row items-center justify-between border-b border-border px-5 py-4">
        <Text class="text-base font-semibold text-foreground">{props.title ?? ""}</Text>
        <View onPress={() => props.onOpenChange(false)} role="button" accessibilityLabel="Close" class="rounded-full p-1.5 active:bg-accent">
          <Icon name="x" size={18} color="#0a0a0a" />
        </View>
      </View>
      <View class="min-h-0 flex-1">{props.children}</View>
      <If when={props.footer}>
        {(f) => (
          <View class="border-t border-border px-5 py-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">{f()}</View>
        )}
      </If>
    </BaseDialog>
  );
}

/* ---------------- Sheets ---------------- */

export type SheetSide = "bottom" | "left" | "right" | "top";

/** Edge panel over a backdrop (wraps `nsh/base` Sheet). Swipe-down / backdrop / Escape close it. */
export function Sheet(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: SheetSide;
  title?: string;
  detents?: SheetDetent[];
  footer?: JSX.Element;
  children?: JSX.Element;
}) {
  const side = props.side ?? "bottom";
  const popupClass =
    side === "bottom" || side === "top"
      ? "bg-background w-full rounded-t-(--radius-2xl) px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]"
      : "bg-background h-full w-[300px] px-5 pt-[calc(env(safe-area-inset-top)+16px)]";
  const cls = side === "top" ? popupClass.replace("rounded-t-(--radius-2xl)", "rounded-b-(--radius-2xl)") : popupClass;
  return (
    <BaseSheet
      open={props.open}
      side={side}
      grabber={side === "bottom"}
      grabberClass="mt-1.5 h-1.5 w-10 self-center rounded-full bg-border"
      backdropClass="bg-black/40"
      popupClass={cls}
      detents={props.detents}
      onOpenChange={(e) => props.onOpenChange(e.open)}
      footer={props.footer}
    >
      <If when={props.title}>
        {(t) => (
          <View class="pb-3 pt-2">
            <Text class="text-lg font-semibold text-foreground">{t()}</Text>
          </View>
        )}
      </If>
      {props.children}
    </BaseSheet>
  );
}

/** Bottom sheet. */
export function BottomSheet(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  detents?: SheetDetent[];
  footer?: JSX.Element;
  children?: JSX.Element;
}) {
  return <Sheet side="bottom" {...props} />;
}

/** Side drawer (left by default): navigation or filters. */
export function Drawer(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: "left" | "right";
  title?: string;
  children?: JSX.Element;
}) {
  return (
    <Sheet open={props.open} onOpenChange={props.onOpenChange} side={props.side ?? "left"} title={props.title}>
      {props.children}
    </Sheet>
  );
}

export interface ActivityAction {
  id: string;
  icon: IconName;
  label: string;
  hint?: string;
  destructive?: boolean;
  onSelect: () => void;
}

/** Activity / share sheet: grabber, title, action rows, optional footer (e.g. a link + Copy). */
export function ActivitySheet(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  actions: ActivityAction[];
  footer?: JSX.Element;
}) {
  return (
    <BottomSheet
      open={props.open}
      onOpenChange={props.onOpenChange}
      title={props.title}
      footer={props.footer}
      detents={[{ fraction: 0.45 }, { fraction: 0.92 }]}
    >
      <View class="gap-1 pb-2">
        <Each of={props.actions} key={(a) => a.id}>
          {(action) => (
            <View
              role="button"
              accessibilityLabel={action().label}
              onPress={() => {
                action().onSelect();
                props.onOpenChange(false);
              }}
              class="flex-row items-center gap-3.5 rounded-(--radius) px-2 py-3 active:bg-accent"
            >
              <View class={`h-10 w-10 items-center justify-center rounded-full ${action().destructive ? "bg-destructive/10" : "bg-secondary"}`}>
                <Icon name={action().icon} size={19} color={action().destructive ? "#dc2626" : "#0a0a0a"} />
              </View>
              <View class="min-w-0 flex-1">
                <Text class={`text-base ${action().destructive ? "text-destructive" : "text-foreground"}`}>{action().label}</Text>
                <If when={action().hint}>
                  {(h) => <Text class="text-xs text-muted-foreground" style={{ numberOfLines: 1 }}>{h()}</Text>}
                </If>
              </View>
              <Icon name="caret-right" size={16} color="#a3a3a3" />
            </View>
          )}
        </Each>
      </View>
      <Separator />
    </BottomSheet>
  );
}

export { Button as SheetButton };
export type { Accessor };
