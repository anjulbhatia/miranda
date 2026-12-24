import { Text, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Polyline, Polygon, Rect, G, Text as SvgText } from "react-native-svg";
import { FONTS } from "../theme";

/* ---------------- Donut ---------------- */

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function Donut(props: { data: DonutSlice[]; size?: number; thickness?: number; centerLabel: string; centerValue: string }) {
  const size = props.size ?? 170;
  const thickness = props.thickness ?? 26;
  const total = props.data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          {props.data.map((d) => {
            const frac = d.value / total;
            const len = Math.max(0, frac * c - 3);
            const offset = -acc * c;
            acc += frac;
            return (
              <Circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={d.color}
                strokeWidth={thickness}
                fill="none"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
              />
            );
          })}
        </G>
      </Svg>
      <View style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontFamily: FONTS.sans, fontSize: 11, color: "#7A7668" }}>{props.centerLabel}</Text>
        <Text style={{ fontFamily: FONTS.sansSemiBold, fontSize: 26, color: "#1C1B17" }}>{props.centerValue}</Text>
      </View>
    </View>
  );
}

/* ---------------- Line (done vs planned) ---------------- */

export interface DayPoint {
  label: string;
  done: number;
  planned: number;
}

export function DayLines(props: { rows: DayPoint[]; doneColor: string; plannedColor: string; muted: string }) {
  const { width } = useWindowDimensions();
  const w = width - 40;
  const h = 170;
  const padX = 8;
  const padTop = 14;
  const padBottom = 24;
  const max = Math.max(4, ...props.rows.flatMap((r) => [r.done, r.planned]));
  const x = (i: number) => padX + (i * (w - padX * 2)) / Math.max(1, props.rows.length - 1);
  const y = (v: number) => padTop + (1 - v / max) * (h - padTop - padBottom);
  const pts = (key: "done" | "planned") => props.rows.map((r, i) => `${x(i)},${y(r[key])}`).join(" ");
  const area = `${padX},${y(0)} ${pts("done")} ${x(props.rows.length - 1)},${y(0)}`;
  return (
    <Svg width={w} height={h}>
      {[0, 0.5, 1].map((f) => (
        <Rect key={f} x={padX} y={y(max * f)} width={w - padX * 2} height={1} fill={props.muted} opacity={0.35} />
      ))}
      <Polygon points={area} fill={props.doneColor} opacity={0.14} />
      <Polyline points={pts("planned")} fill="none" stroke={props.plannedColor} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <Polyline points={pts("done")} fill="none" stroke={props.doneColor} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {props.rows.map((r, i) =>
        i % 3 === 0 || i === props.rows.length - 1 ? (
          <SvgText key={i} x={x(i)} y={h - 6} fontSize={10} fill={props.muted} textAnchor="middle" fontFamily={FONTS.sans}>
            {r.label}
          </SvgText>
        ) : null,
      )}
    </Svg>
  );
}

/* ---------------- Bar (by weekday) ---------------- */

export interface WeekBar {
  label: string;
  value: number;
}

export function WeekBars(props: { rows: WeekBar[]; color: string; muted: string; foreground: string }) {
  const { width } = useWindowDimensions();
  const w = width - 40;
  const h = 160;
  const padX = 6;
  const padTop = 22;
  const padBottom = 24;
  const max = Math.max(4, ...props.rows.map((r) => r.value));
  const slot = (w - padX * 2) / props.rows.length;
  const barW = Math.min(34, slot * 0.55);
  const y = (v: number) => padTop + (1 - v / max) * (h - padTop - padBottom);
  return (
    <Svg width={w} height={h}>
      {[0, 0.5, 1].map((f) => (
        <Rect key={f} x={padX} y={y(max * f)} width={w - padX * 2} height={1} fill={props.muted} opacity={0.35} />
      ))}
      {props.rows.map((r, i) => {
        const cx = padX + slot * i + slot / 2;
        return (
          <G key={r.label}>
            <Rect x={cx - barW / 2} y={y(r.value)} width={barW} height={Math.max(0, y(0) - y(r.value))} rx={6} fill={props.color} />
            {r.value > 0 ? (
              <SvgText x={cx} y={y(r.value) - 6} fontSize={11} fill={props.muted} textAnchor="middle" fontFamily={FONTS.sans}>
                {r.value}
              </SvgText>
            ) : null}
            <SvgText x={cx} y={h - 6} fontSize={11} fill={props.foreground} textAnchor="middle" fontFamily={FONTS.sans}>
              {r.label}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}
