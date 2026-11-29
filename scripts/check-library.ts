import { parseAbc } from "../lib/import/abc";
import { LIBRARY_TUNES } from "../lib/library/catalog";

let failed = 0;
for (const tune of LIBRARY_TUNES) {
  const result = parseAbc(tune.abc);
  if (!result.ok) {
    console.error("FAIL", tune.slug, result.error);
    failed++;
    continue;
  }
  const notes = result.score.notes;
  const low = Math.min(...notes.map((n) => n.midi));
  const high = Math.max(...notes.map((n) => n.midi));
  const beats = notes.reduce((sum, n) => sum + n.beats, 0);
  console.log(
    tune.slug.padEnd(32),
    String(notes.length).padStart(3),
    "notes",
    `midi ${low}-${high}`,
    `${beats.toFixed(1)} beats`,
    `${result.score.bpm} bpm`,
    result.score.warnings.join(" | "),
  );
}
console.log(failed === 0 ? "OK" : `${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
