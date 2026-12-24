import { Text, View } from "nsh";
import { Spinner } from "@miranda/ui";

/** Splash: quiet wordmark. Shown only while the on-device store loads. */
export function SplashScreen() {
  return (
    <View class="flex-1 items-center justify-center bg-background px-8 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <Text class="font-display text-[64px] italic leading-none text-foreground">miranda</Text>
      <Text class="mt-4 text-center text-base leading-6 text-muted-foreground">
        Your day, on paper.{"\n"}Tasks, plans and thoughts in one calm place.
      </Text>
      <View class="mt-14">
        <Spinner />
      </View>
      <Text class="absolute bottom-10 text-xs tracking-widest text-muted-foreground">JOURNAL · PLAN · REVIEW</Text>
    </View>
  );
}
