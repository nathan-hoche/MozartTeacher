import { parseAbc } from "./abc";
import { parseMidi } from "./midi";
import { parseMusicXml } from "./musicxml";
import { isNoteList, parseNoteList } from "./note-list";
import {
  MAX_IMPORTED_NOTES,
  normaliseNotes,
  suggestLevel,
  type ImportFormat,
  type ImportedNote,
  type ImportMeter,
  type ImportWarning,
  type ParseResult,
} from "./types";

export type ImportedScore = {
  format: ImportFormat;
  title: string;
  composer: string;
  bpm: number;
  notes: ImportedNote[];
  left?: ImportedNote[];
  meter: ImportMeter;
  clef: "treble" | "bass";
  warnings: ImportWarning[];
  level: 1 | 2 | 3 | 4 | 5 | 6;
};

export type ImportResult =
  | { ok: true; score: ImportedScore }
  | { ok: false; error: string };

function titleFromFileName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\w/, (char) => char.toUpperCase());
}

function looksLikeMusicXml(text: string): boolean {
  const head = text.slice(0, 400);
  return (
    /^\s*<\?xml/.test(head) ||
    /<score-partwise\b/.test(head) ||
    /<score-timewise\b/.test(head) ||
    /<!DOCTYPE score-partwise/.test(head)
  );
}

function looksLikeAbc(text: string): boolean {
  return /^\s*[A-Za-z]:/m.test(text) && /^\s*K:/m.test(text);
}

function finish(
  parsed: ParseResult,
  fallbackTitle: string,
): ImportResult {
  if (!parsed.ok) return parsed;
  const warnings = [...parsed.score.warnings];
  const notes = normaliseNotes(parsed.score.notes, warnings);
  const left = parsed.score.left
    ? normaliseNotes(parsed.score.left, warnings)
    : undefined;

  if (notes.length === 0) {
    return { ok: false, error: "No playable notes were found after cleaning up the score." };
  }
  if (notes.length > MAX_IMPORTED_NOTES) {
    return {
      ok: false,
      error: `This score has more than ${MAX_IMPORTED_NOTES} notes. Import a shorter excerpt.`,
    };
  }

  return {
    ok: true,
    score: {
      ...parsed.score,
      title: parsed.score.title || fallbackTitle,
      notes,
      left: left && left.length > 0 ? left : undefined,
      warnings,
      level: suggestLevel(notes),
    },
  };
}

/**
 * Import ABC, MusicXML, MIDI or the plain "C4:1 D4:1" note list.
 * The result is always one monophonic melody, which is what the mic can grade.
 */
export function importScore(fileName: string, data: string | ArrayBuffer): ImportResult {
  const fallbackTitle = titleFromFileName(fileName) || "Imported piece";

  if (data instanceof ArrayBuffer) {
    try {
      return finish(parseMidi(data), fallbackTitle);
    } catch {
      return {
        ok: false,
        error: "This MIDI file is damaged or incomplete.",
      };
    }
  }

  const text = data.replace(/^\uFEFF/, "");
  if (!text.trim()) return { ok: false, error: "The file is empty." };

  if (looksLikeMusicXml(text)) {
    return finish(parseMusicXml(text), fallbackTitle);
  }
  if (looksLikeAbc(text)) {
    return finish(parseAbc(text), fallbackTitle);
  }
  if (isNoteList(text)) {
    const list = parseNoteList(text);
    if ("error" in list) {
      if (list.error === "empty") return { ok: false, error: "No notes found." };
      if (list.error === "tooMany") {
        return {
          ok: false,
          error: `Too many notes (the limit is ${MAX_IMPORTED_NOTES}).`,
        };
      }
      return { ok: false, error: `Unreadable note: “${list.error}”.` };
    }
    return finish(
      {
        ok: true,
        score: {
          format: "notes",
          title: "",
          composer: "",
          bpm: 100,
          notes: list.notes,
          meter: [4, 4],
          clef: "treble",
          warnings: [],
        },
      },
      fallbackTitle,
    );
  }

  return {
    ok: false,
    error:
      "Unrecognised format. Use ABC (.abc), MusicXML (.xml/.musicxml), MIDI (.mid) or a note list like C4:1 D4:1.",
  };
}

export function importFormatFromFile(fileName: string): ImportFormat | null {
  const extension = /\.([^.]+)$/.exec(fileName.toLowerCase())?.[1];
  if (extension === "abc") return "abc";
  if (extension === "xml" || extension === "musicxml") return "musicxml";
  if (extension === "mid" || extension === "midi") return "midi";
  if (extension === "txt") return "notes";
  return null;
}
