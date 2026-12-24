import { effect, signal, View } from "nsh";
import { SnackbarHost } from "@miranda/ui";
import { loadStore } from "./store";
import { SplashScreen } from "../features/splash/SplashScreen";
import { AppShell } from "../features/shell/AppShell";

/** Root: splash while the local store loads (instant, on-device), then straight in.
 * No login, no account — the journal is yours the moment the app opens. */
const ready = signal(false);

export function Root() {
  effect(() => {
    let cancelled = false;
    (async () => {
      await loadStore();
      // A beat for the wordmark to land, however fast the disk was.
      await new Promise((r) => setTimeout(r, 550));
      if (!cancelled) ready.set(true);
    })();
    return () => {
      cancelled = true;
    };
  });

  return (
    <View class="flex-1 bg-background">
      <If when={!ready()}>
        <SplashScreen />
      </If>
      <If when={ready()}>
        <AppShell />
      </If>
      <SnackbarHost />
    </View>
  );
}
