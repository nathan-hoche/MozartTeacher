import type { TFunction } from "i18next";

/**
 * Turn a semitone distance into a sentence in the active language:
 * "one key higher", "5 keys lower", "an octave higher", "the same note".
 */
export function distanceText(from: number, to: number, t: TFunction): string {
  const diff = to - from;
  if (diff === 0) return t("drill.sameNote");
  const direction = diff > 0 ? t("drill.above") : t("drill.below");
  const steps = Math.abs(diff);
  if (steps === 12) return t("drill.octaveAway", { direction });
  if (steps === 1) return t("drill.oneKey", { direction });
  return t("drill.keysAway", { count: steps, direction });
}
