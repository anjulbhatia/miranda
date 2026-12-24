/** @miranda/ui — Miranda component library on NSH primitives + nsh/base.
 *
 * Task 1 surface: ActivitySheet, BottomSheet, Modal, Drawer, FAB, NavigationBar,
 * AppBar, Badge, Dialog, List (VirtualList/ListRow/ListSection), Menu, Snackbar,
 * Switch, Tab/Tabs, Toolbar — plus Button, Avatar, TextField, Chip, Icon.
 */
export { Icon } from "./icons";
export type { IconName } from "./icons";

export { Button, IconButton, Badge, Chip, Avatar, Separator, Spinner, EmptyState } from "./primitives";
export type { ButtonVariant, ButtonSize } from "./primitives";

export { AppBar, AppBarActions, NavigationBar, Toolbar, ToolbarSpacer, ToolbarLabel } from "./bars";
export type { NavTab } from "./bars";

export { Dialog, Modal, Sheet, BottomSheet, Drawer, ActivitySheet, confirmDialog } from "./overlays";
export type { SheetSide, ActivityAction } from "./overlays";

export { Switch, Tabs, Menu, FAB, FABDock, TextField, SnackbarHost, snackbar } from "./controls";
export type { TabDef, MenuEntry } from "./controls";

export { VirtualList, ListSection, ListRow, ConversationRow } from "./lists";
