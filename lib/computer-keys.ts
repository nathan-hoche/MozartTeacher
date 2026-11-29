/** Computer keyboard → MIDI, laid out like a piano on the home row. */
export const COMPUTER_KEYS: Record<string, number> = {
  a: 60,
  w: 61,
  s: 62,
  e: 63,
  d: 64,
  f: 65,
  t: 66,
  g: 67,
  y: 68,
  h: 69,
  u: 70,
  j: 71,
  k: 72,
};

export function computerKeyFor(midi: number): string | null {
  for (const [key, value] of Object.entries(COMPUTER_KEYS)) {
    if (value === midi) return key.toUpperCase();
  }
  return null;
}

/** The white-key row, in order, used by the fallback keyboard legend. */
export const COMPUTER_WHITE_KEYS = ["a", "s", "d", "f", "g", "h", "j", "k"] as const;
