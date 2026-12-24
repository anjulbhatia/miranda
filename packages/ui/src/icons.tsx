import { Image } from "nsh";
import type { ImageStyle } from "nsh";
import i0 from "../assets/icons/alarm.svg";
import i1 from "../assets/icons/arrow-clockwise.svg";
import i2 from "../assets/icons/arrow-left.svg";
import i3 from "../assets/icons/bell.svg";
import i4 from "../assets/icons/bookmark-simple.svg";
import i5 from "../assets/icons/calendar-blank.svg";
import i6 from "../assets/icons/calendar-check.svg";
import i7 from "../assets/icons/calendar-plus.svg";
import i8 from "../assets/icons/caret-down.svg";
import i9 from "../assets/icons/caret-right.svg";
import i10 from "../assets/icons/chart-bar.svg";
import i11 from "../assets/icons/chart-line.svg";
import i12 from "../assets/icons/chart-pie.svg";
import i13 from "../assets/icons/chat-circle-text.svg";
import i14 from "../assets/icons/chat-circle.svg";
import i15 from "../assets/icons/check-circle.svg";
import i16 from "../assets/icons/check.svg";
import i17 from "../assets/icons/circle.svg";
import i18 from "../assets/icons/clock.svg";
import i19 from "../assets/icons/coffee.svg";
import i20 from "../assets/icons/compass.svg";
import i21 from "../assets/icons/dots-three-vertical.svg";
import i22 from "../assets/icons/dots-three.svg";
import i23 from "../assets/icons/envelope.svg";
import i24 from "../assets/icons/eye-slash.svg";
import i25 from "../assets/icons/eye.svg";
import i26 from "../assets/icons/flag.svg";
import i27 from "../assets/icons/gear.svg";
import i28 from "../assets/icons/heart.svg";
import i29 from "../assets/icons/hourglass-simple.svg";
import i30 from "../assets/icons/house.svg";
import i31 from "../assets/icons/image.svg";
import i32 from "../assets/icons/info.svg";
import i33 from "../assets/icons/leaf.svg";
import i34 from "../assets/icons/list.svg";
import i35 from "../assets/icons/lock.svg";
import i36 from "../assets/icons/magnifying-glass.svg";
import i37 from "../assets/icons/map-pin.svg";
import i38 from "../assets/icons/map-trifold.svg";
import i39 from "../assets/icons/microphone.svg";
import i40 from "../assets/icons/moon-stars.svg";
import i41 from "../assets/icons/moon.svg";
import i42 from "../assets/icons/navigation-arrow.svg";
import i43 from "../assets/icons/notebook.svg";
import i44 from "../assets/icons/paper-plane-tilt.svg";
import i45 from "../assets/icons/pencil-simple.svg";
import i46 from "../assets/icons/phone.svg";
import i47 from "../assets/icons/plus.svg";
import i48 from "../assets/icons/share-network.svg";
import i49 from "../assets/icons/shield-check.svg";
import i50 from "../assets/icons/sidebar-simple.svg";
import i51 from "../assets/icons/sign-out.svg";
import i52 from "../assets/icons/smiley.svg";
import i53 from "../assets/icons/sparkle.svg";
import i54 from "../assets/icons/sun.svg";
import i55 from "../assets/icons/target.svg";
import i56 from "../assets/icons/timer.svg";
import i57 from "../assets/icons/trash.svg";
import i58 from "../assets/icons/trend-up.svg";
import i59 from "../assets/icons/user-plus.svg";
import i60 from "../assets/icons/user.svg";
import i61 from "../assets/icons/users.svg";
import i62 from "../assets/icons/video-camera.svg";
import i63 from "../assets/icons/warning-circle.svg";
import i64 from "../assets/icons/x.svg";

export type IconName = "alarm" | "arrow-clockwise" | "arrow-left" | "bell" | "bookmark-simple" | "calendar-blank" | "calendar-check" | "calendar-plus" | "caret-down" | "caret-right" | "chart-bar" | "chart-line" | "chart-pie" | "chat-circle-text" | "chat-circle" | "check-circle" | "check" | "circle" | "clock" | "coffee" | "compass" | "dots-three-vertical" | "dots-three" | "envelope" | "eye-slash" | "eye" | "flag" | "gear" | "heart" | "hourglass-simple" | "house" | "image" | "info" | "leaf" | "list" | "lock" | "magnifying-glass" | "map-pin" | "map-trifold" | "microphone" | "moon-stars" | "moon" | "navigation-arrow" | "notebook" | "paper-plane-tilt" | "pencil-simple" | "phone" | "plus" | "share-network" | "shield-check" | "sidebar-simple" | "sign-out" | "smiley" | "sparkle" | "sun" | "target" | "timer" | "trash" | "trend-up" | "user-plus" | "user" | "users" | "video-camera" | "warning-circle" | "x";

const ICONS: Record<string, unknown> = {
  "alarm": i0,
  "arrow-clockwise": i1,
  "arrow-left": i2,
  "bell": i3,
  "bookmark-simple": i4,
  "calendar-blank": i5,
  "calendar-check": i6,
  "calendar-plus": i7,
  "caret-down": i8,
  "caret-right": i9,
  "chart-bar": i10,
  "chart-line": i11,
  "chart-pie": i12,
  "chat-circle-text": i13,
  "chat-circle": i14,
  "check-circle": i15,
  "check": i16,
  "circle": i17,
  "clock": i18,
  "coffee": i19,
  "compass": i20,
  "dots-three-vertical": i21,
  "dots-three": i22,
  "envelope": i23,
  "eye-slash": i24,
  "eye": i25,
  "flag": i26,
  "gear": i27,
  "heart": i28,
  "hourglass-simple": i29,
  "house": i30,
  "image": i31,
  "info": i32,
  "leaf": i33,
  "list": i34,
  "lock": i35,
  "magnifying-glass": i36,
  "map-pin": i37,
  "map-trifold": i38,
  "microphone": i39,
  "moon-stars": i40,
  "moon": i41,
  "navigation-arrow": i42,
  "notebook": i43,
  "paper-plane-tilt": i44,
  "pencil-simple": i45,
  "phone": i46,
  "plus": i47,
  "share-network": i48,
  "shield-check": i49,
  "sidebar-simple": i50,
  "sign-out": i51,
  "smiley": i52,
  "sparkle": i53,
  "sun": i54,
  "target": i55,
  "timer": i56,
  "trash": i57,
  "trend-up": i58,
  "user-plus": i59,
  "user": i60,
  "users": i61,
  "video-camera": i62,
  "warning-circle": i63,
  "x": i64,
};

/** Phosphor icon (regular weight), tinted to `color`. SVG `fill="currentColor"` shapes tint via `tintColor`. */
export function Icon(props: { name: IconName; size?: number; color?: string }) {
  const size = props.size ?? 22;
  return <Image src={ICONS[props.name] as never} style={{ width: size, height: size, tintColor: props.color ?? "#737373" } as ImageStyle} />;
}
