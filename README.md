# Miranda

A daily journaling + productivity app. Open it and start: no login, no
account, no server — your tasks, plans and journal live on your device.

- **Today** — quick-add tasks, a free-form timeline of timed items, to-do
  list with priorities, overdue surfacing, done-today.
- **Journal** — a borderless page per day: write freely, set the day's mood.
- **Stats** — donut (tasks by category), line (done vs planned, 14 days),
  bar (tasks by weekday), computed live from your data.

One TypeScript codebase, native everywhere via [Native Shell](https://nsh.dev):
phone, desktop, web and terminal. Backend: none (local-first, NSH Storage).

## Run it

Prereqs: [Bun](https://bun.com) and the NSH CLI
(Windows: `irm https://nsh.dev/install.ps1 | iex`; macOS/Linux:
`curl -fsSL https://nsh.dev/install.sh | sh`).

```bash
bun install

bun run dev:app        # native desktop window (host OS)
bun run dev:web        # browser
bun run dev:tui        # terminal
nsh run --target ios   # iOS simulator (macOS + Xcode)
nsh run --target android

nsh package --target windows   # or android / macos / linux / web
```

## Verify

```bash
bun run check        # nsh check — types for client + ui package
bun run test:app     # nsh test — headless UI tests
nsh build .          # bundle into .nsh/out
```

## Layout

```
nsh.json                  app manifest (entry, theme, window)
apps/client/
  App.tsx                 mount + fonts (Inter, Instrument Serif)
  theme.json              warm-paper design tokens, light + dark, chart colors
  core/
    store.ts              local-first store (Storage), seed on first launch
    router.ts             the three tabs
    Root.tsx              splash (store load) -> app
  features/
    today/                timeline, tasks, quick-add
    plan/                 PlanComposer modal (task/event/meeting/reminder)
    journal/              daily page + mood + past entries
    stats/                donut / line / bar (nsh/base/plot)
    shell/                AppShell (floating pill nav), ScreenLayout
    splash/
packages/ui/              styled component library on nsh/base (see below)
packages/shared/          domain types, date helpers, first-launch seed
```

### Design

Modern and modular, free-form rather than boxy: warm paper background,
deep-green primary, serif-italic display type (Instrument Serif) for dates
and headings, tonal filled surfaces instead of bordered cards, a floating
pill navigation bar, and generous whitespace. Charts use the theme's chart
tokens.

### Data

Everything persists on-device (`miranda.journal.v1` in NSH Storage — app
storage on native, localStorage on web). First launch seeds a believable
fortnight so Stats has shape; delete anything from its edit sheet.

Reminders surface on Today (due/overdue) and fire a system notification
while the app is open when they come due — NSH notifications are
immediate-only (no background scheduler in the API), so there are no
background pings while the app is closed. That limitation is the platform's,
not a missing feature toggle.

## `packages/ui`

Styled components on NSH primitives + `nsh/base`: `AppBar` (borderless,
serif option), `NavigationBar` (floating pill), `Button`, `Badge`, `Chip`,
`Avatar`, `Tabs`, `Switch`, `Toolbar`, `Menu`, `Dialog`, `Modal`, `Sheet`,
`BottomSheet`, `ActivitySheet`, `Drawer`, `FAB`, `VirtualList`/`ListRow`/
`ListSection`, `TextField`, `SnackbarHost` + `snackbar`, `Icon` (65 Phosphor
icons), `Spinner`, `EmptyState`, `Separator`.

## React Native twin (apps/mobile)

The same app, rebuilt in React Native (Expo SDK 58) for comparison: same
`@miranda/shared` domain (types, date utils, seed), same storage key
(`miranda.journal.v1`, AsyncStorage instead of NSH Storage), same three
screens, hand-rolled SVG donut/line/bar charts (react-native-svg), floating
pill tabs (text labels  no Phosphor RN package exists). Differences are the
shell only: fonts via `expo-font`, navigation by state (screens stay mounted
with `display:none`, same trick as NSH), notifications not ported.

```bash
bun install                     # monorepo root
bun run dev:mobile              # expo start (scan with Expo Go, or dev build)
cd apps/mobile && bunx expo prebuild --platform android   # generate android/
```

Android project is generated (CNG) and gitignored  `android-rn.yml` (below)
regenerates it in CI and builds a debug APK with Gradle.

## CI / packaging (GitHub Actions)

Workflows in `.github/workflows/`:

| Workflow | Trigger | Runner | Output (artifact) |
|---|---|---|---|
| `ci.yml` | push to `main`, PRs, manual | Windows | — (nsh check + tests gate) |
| `android.yml` | `v*` tags, manual | Ubuntu | `Miranda.apk` (debug-signed; release via secrets) |
| `windows.yml` | `v*` tags, manual | Windows | app dir + `.zip` + `<Name>-setup.exe` installer |
| `android-rn.yml` | `v*` tags, manual | Ubuntu | RN twin APK (Expo prebuild + Gradle debug) |

Both packaging workflows install Bun + the NSH CLI, run `nsh check`, then
`nsh package --target <android|windows> --app-version <tag> --build <run #>`
(version comes from the `vX.Y.Z` tag; manual runs default to `0.1.0`).

Android release signing: add repo secrets `ANDROID_KEYSTORE_BASE64`
(base64 of your `.jks`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` —
the workflow decodes the keystore and passes it to `nsh package`. Without
them the APK is debug-signed (installable for testing, not for Play).

Note: the first tag-triggered run downloads the Android/iOS runtimes NSH
needs; that's normal.
