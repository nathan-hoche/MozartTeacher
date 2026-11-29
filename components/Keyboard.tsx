"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";
import { keyboardGeometry } from "@/lib/music";
import { formatNote, pitchClassLabel } from "@/lib/notes";
import { useNoteFormat } from "@/components/NoteFormatProvider";
import { computerKeyFor } from "@/lib/computer-keys";
import { getEngine } from "@/lib/engine";

type Props = {
  low?: number;
  high?: number;
  /** keys currently sounding (brass fill) */
  active?: number[];
  /** the key the exercise is asking for (brass outline) */
  target?: number | null;
  onKey?: (midi: number) => void;
  labels?: "c" | "all" | "none";
  /** show the computer-keyboard letter on each key */
  keyHints?: boolean;
  /** target width of one white key, in px; the whole keyboard is capped at this */
  keyWidth?: number;
  className?: string;
};

export function Keyboard({
  low = 48,
  high = 84,
  active = [],
  target = null,
  onKey,
  labels = "c",
  keyHints = false,
  keyWidth = 56,
  className = "",
}: Props) {
  const uid = useId().replace(/:/g, "");
  const { t } = useTranslation();
  const format = useNoteFormat();
  const geometry = keyboardGeometry(low, high);
  const activeSet = new Set(active);
  const whiteH = 300;
  const blackH = 188;
  const width = geometry.width;

  const press = (midi: number) => {
    getEngine().noteOn(midi, 1.1);
    onKey?.(midi);
  };

  return (
    <div className={`w-full overflow-x-auto pb-1 ${className}`}>
      <svg
        viewBox={`0 0 ${width} ${whiteH}`}
        style={{ maxWidth: geometry.whiteCount * keyWidth }}
        className="mx-auto block h-auto w-full select-none"
        role="group"
        aria-label={t("keyboard.aria")}
      >
        <defs>
          <linearGradient id={`${uid}-white`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbf7ef" />
            <stop offset="72%" stopColor="#f2ece0" />
            <stop offset="100%" stopColor="#ded6c7" />
          </linearGradient>
          <linearGradient id={`${uid}-white-on`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4d9a4" />
            <stop offset="100%" stopColor="#d9a441" />
          </linearGradient>
          <linearGradient id={`${uid}-black`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3a4049" />
            <stop offset="55%" stopColor="#1c2026" />
            <stop offset="100%" stopColor="#0c0e11" />
          </linearGradient>
          <linearGradient id={`${uid}-black-on`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#efc179" />
            <stop offset="100%" stopColor="#b9812a" />
          </linearGradient>
        </defs>

        {geometry.keys
          .filter((key) => !key.black)
          .map((key) => {
            const x = geometry.x(key);
            const on = activeSet.has(key.midi);
            const isTarget = target === key.midi;
            const showLabel = labels === "all" || (labels === "c" && key.midi % 12 === 0);
            const hint = keyHints ? computerKeyFor(key.midi) : null;
            const labelY = whiteH - 16;

            return (
              <g
                key={key.midi}
                onPointerDown={(event) => {
                  event.preventDefault();
                  press(key.midi);
                }}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={formatNote(key.midi, format)}
                onKeyDown={(event) => {
                  if (event.repeat) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    press(key.midi);
                  }
                }}
              >
                <path
                  d={`M${x + 1.5} 0 H${x + 98.5} V286 Q${x + 98.5} 298.5 ${x + 86} 298.5 H${x + 14} Q${x + 1.5} 298.5 ${x + 1.5} 286 Z`}
                  fill={on ? `url(#${uid}-white-on)` : `url(#${uid}-white)`}
                  stroke={isTarget ? "#e6b566" : "#c9c1b2"}
                  strokeWidth={isTarget ? 4 : 1}
                />
                {hint ? (
                  <g>
                    <rect
                      x={x + 33}
                      y={labelY - 44}
                      width={34}
                      height={30}
                      rx={6}
                      fill="rgba(20,22,26,0.08)"
                    />
                    <text
                      x={x + 50}
                      y={labelY - 22}
                      textAnchor="middle"
                      fontSize={17}
                      fontFamily="ui-monospace, monospace"
                      fill="#4a5058"
                    >
                      {hint}
                    </text>
                  </g>
                ) : null}
                {showLabel ? (
                  <text
                    x={x + 50}
                    y={labelY}
                    textAnchor="middle"
                    fontSize={key.midi % 12 === 0 ? 21 : 17}
                    fontWeight={key.midi % 12 === 0 ? 600 : 400}
                    fill={key.midi % 12 === 0 ? "#8a6420" : "#7c7468"}
                  >
                    {key.midi % 12 === 0
                      ? formatNote(key.midi, format)
                      : pitchClassLabel(key.midi % 12, format)}
                  </text>
                ) : null}
              </g>
            );
          })}

        {geometry.keys
          .filter((key) => key.black)
          .map((key) => {
            const x = geometry.x(key);
            const on = activeSet.has(key.midi);
            const isTarget = target === key.midi;
            const hint = keyHints ? computerKeyFor(key.midi) : null;

            return (
              <g
                key={key.midi}
                onPointerDown={(event) => {
                  event.preventDefault();
                  press(key.midi);
                }}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={formatNote(key.midi, format)}
                onKeyDown={(event) => {
                  if (event.repeat) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    press(key.midi);
                  }
                }}
              >
                <rect
                  x={x}
                  y={0}
                  width={geometry.blackWidth}
                  height={blackH}
                  rx={5}
                  fill={on ? `url(#${uid}-black-on)` : `url(#${uid}-black)`}
                  stroke={isTarget ? "#e6b566" : "#000"}
                  strokeWidth={isTarget ? 4 : 1}
                />
                {labels === "all" ? (
                  <text
                    x={x + geometry.blackWidth / 2}
                    y={blackH - 12}
                    textAnchor="middle"
                    fontSize={13}
                    fill={on ? "#2a1d05" : "#c9c1b2"}
                  >
                    {pitchClassLabel(key.midi % 12, format)}
                  </text>
                ) : null}
                {hint ? (
                  <text
                    x={x + geometry.blackWidth / 2}
                    y={blackH - 22}
                    textAnchor="middle"
                    fontSize={14}
                    fontFamily="ui-monospace, monospace"
                    fill={on ? "#2a1d05" : "#9aa2ab"}
                  >
                    {hint}
                  </text>
                ) : null}
              </g>
            );
          })}
      </svg>
      <span className="sr-only">
        {t("keyboard.range", {
          low: formatNote(low, format),
          high: formatNote(high, format),
        })}
      </span>
    </div>
  );
}
