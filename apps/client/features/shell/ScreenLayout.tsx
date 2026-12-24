import { View } from "nsh";
import type { JSX } from "nsh";
import { NavPage } from "nsh/base";
import { AppBar } from "@miranda/ui";

/** Screen layout system.
 *
 * A screen that is a direct NavStack route uses `ScreenLayout` (NavPage + AppBar):
 * phones get the native page behaviour, desktop/web show our AppBar in the header slot.
 *
 * Tab screens are NOT routes — all five stay mounted under the tabs page — so they pass
 * `bare` and render AppBar + body only. A NavPage rendered outside a NavStack is not shown. */
export function ScreenLayout(props: {
  title: string;
  subtitle?: string;
  systemTitle?: string;
  serif?: boolean;
  large?: boolean;
  onBack?: () => void;
  trailing?: JSX.Element;
  headerChildren?: JSX.Element;
  hideHeader?: boolean;
  bare?: boolean;
  children?: JSX.Element;
}) {
  const bar = props.hideHeader ? null : (
    <AppBar title={props.title} subtitle={props.subtitle} serif={props.serif} large={props.large} onBack={props.onBack} trailing={props.trailing}>
      {props.headerChildren}
    </AppBar>
  );
  if (props.bare) {
    return (
      <View class="min-h-0 flex-1 flex-col bg-background">
        {bar}
        <View class="min-h-0 flex-1 bg-background">{props.children}</View>
      </View>
    );
  }
  return (
    <NavPage
      title={props.systemTitle ?? props.title}
      headerVisible={false}
      header={bar ?? undefined}
      class="flex-1 bg-background"
      style={{ flex: 1 }}
    >
      <View class="min-h-0 flex-1 bg-background">{props.children}</View>
    </NavPage>
  );
}
